// A deliberately bounded MySQL2-compatible training adapter. Not a MySQL server.
const clone = value => structuredClone(value);
const unquote = name => name.replaceAll('`', '').trim();

function tokens(sql, params) {
  let cursor = 0;
  const pieces = sql.match(/'(?:''|[^'])*'|`[^`]+`|>=|<=|<>|!=|[(),=<>?]|-?\d+(?:\.\d+)?|[a-zA-Z_][\w.]*/g) || [];
  return pieces.map(value => {
    if (value === '?') {
      if (cursor >= params.length) throw new Error('SQL: จำนวน parameters ไม่ครบ');
      return { value: params[cursor++], literal: true };
    }
    if (value.startsWith("'")) return { value: value.slice(1, -1).replaceAll("''", "'"), literal: true };
    if (/^-?\d/.test(value)) return { value: Number(value), literal: true };
    if (/^(NULL|TRUE|FALSE)$/i.test(value)) return { value: /^null$/i.test(value) ? null : /^true$/i.test(value) ? 1 : 0, literal: true };
    return { value: unquote(value), literal: false };
  });
}

function predicate(sql, params) {
  const input = tokens(sql, params);
  let cursor = 0;
  const peek = word => String(input[cursor]?.value).toUpperCase() === word;
  const take = () => { if (!input[cursor]) throw new Error('SQL WHERE ไม่สมบูรณ์'); return input[cursor++]; };
  const expect = word => { if (!peek(word)) throw new Error(`SQL: expected ${word}`); cursor++; };
  const operand = token => row => token.literal ? token.value : row[token.value.split('.').at(-1)];
  const atom = () => {
    if (peek('(')) { cursor++; const fn = or(); expect(')'); return fn; }
    const left = operand(take());
    const op = String(take().value).toUpperCase();
    if (op === 'IS') { const negate = peek('NOT'); if (negate) cursor++; expect('NULL'); return row => negate ? left(row) != null : left(row) == null; }
    if (op === 'IN') {
      expect('('); const values = [operand(take())];
      while (peek(',')) { cursor++; values.push(operand(take())); }
      expect(')'); return row => values.some(fn => equal(left(row), fn(row)));
    }
    const right = operand(take());
    if (!['=', '!=', '<>', '>', '<', '>=', '<=', 'LIKE'].includes(op)) throw new Error(`SQL operator ${op} ยังไม่รองรับในโหมดเบราว์เซอร์`);
    return row => {
      const a = left(row), b = right(row);
      if (a == null || b == null) return false;
      if (op === '=') return equal(a, b);
      if (op === '!=' || op === '<>') return !equal(a, b);
      if (op === '>') return a > b;
      if (op === '<') return a < b;
      if (op === '>=') return a >= b;
      if (op === '<=') return a <= b;
      const pattern = String(b).replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replaceAll('%', '.*').replaceAll('_', '.');
      return new RegExp(`^${pattern}$`, 'i').test(String(a));
    };
  };
  const and = () => { let left = atom(); while (peek('AND')) { cursor++; const a = left, b = atom(); left = row => a(row) && b(row); } return left; };
  const or = () => { let left = and(); while (peek('OR')) { cursor++; const a = left, b = and(); left = row => a(row) || b(row); } return left; };
  const fn = or();
  if (cursor !== input.length) throw new Error('SQL WHERE มีส่วนที่ยังไม่รองรับ');
  return fn;
}
function equal(a, b) { return String(a).toLocaleLowerCase() === String(b).toLocaleLowerCase(); }

export function createTrainingDatabase(seed) {
  let tables = clone(seed);
  const columns = {
    countries: ['id','country_code','name','continent','region','surface_area','population','head_of_state','created_at'],
    cities: ['id','name','country_id','district','population','is_capital','created_at']
  };
  const table = name => { if (!tables[name]) throw new Error(`Table '${name}' doesn't exist`); return tables[name]; };
  function validate(name, data) {
    for (const key of Object.keys(data)) if (!columns[name].includes(key)) throw new Error(`Unknown column '${key}'`);
  }
  async function query(raw, values = []) {
    if (typeof raw !== 'string') throw new Error('โหมดฝึกรับ query(sql, values)');
    const sql = raw.replace(/;\s*$/, '').trim().replace(/\s+/g, ' ');
    const params = Array.isArray(values) ? values : [values];
    let m;
    if ((m = /^SELECT (.+?) FROM `?(\w+)`?(?: WHERE (.*?))?(?: ORDER BY (.*?))?(?: LIMIT (.*?))?(?: OFFSET (.*))?$/i.exec(sql))) {
      const [, fields, name, where, order, limit, offset] = m;
      let rows = clone(table(name));
      let index = 0;
      if (where) { const count = (where.match(/\?/g) || []).length; rows = rows.filter(predicate(where, params.slice(0, count))); index += count; }
      if (/^COUNT\(\*\)/i.test(fields)) {
        const alias = /^COUNT\(\*\)(?: AS)?\s+(\w+)$/i.exec(fields)?.[1] || 'COUNT(*)';
        return [[{ [alias]: rows.length }], []];
      }
      if (order) {
        const specs = order.split(',').map(s => { const p = /^(?:\w+\.)?`?(\w+)`?(?: (ASC|DESC))?$/i.exec(s.trim()); if (!p) throw new Error('ORDER BY ไม่รองรับ'); return [p[1], p[2]?.toUpperCase() === 'DESC' ? -1 : 1]; });
        rows.sort((a,b) => { for (const [key, dir] of specs) { if (a[key] < b[key]) return -dir; if (a[key] > b[key]) return dir; } return 0; });
      }
      if (limit) {
        const n = x => x.trim() === '?' ? Number(params[index++]) : Number(x);
        let count, start = 0;
        if (limit.includes(',')) { const parts = limit.split(','); start = n(parts[0]); count = n(parts[1]); }
        else { count = n(limit); if (offset) start = n(offset); }
        if (!Number.isInteger(count) || !Number.isInteger(start) || count < 0 || start < 0) throw new Error('LIMIT/OFFSET ต้องเป็นจำนวนเต็มไม่ติดลบ');
        rows = rows.slice(start, start + count);
      }
      if (fields !== '*') {
        const picks = fields.split(',').map(s => { const p = /^(?:\w+\.)?`?(\w+)`?(?: AS (\w+))?$/i.exec(s.trim()); if (!p) throw new Error('SELECT expression ไม่รองรับ'); return [p[1], p[2] || p[1]]; });
        rows = rows.map(row => Object.fromEntries(picks.map(([key, alias]) => { if (!columns[name].includes(key)) throw new Error(`Unknown column '${key}'`); return [alias,row[key]]; })));
      }
      return [rows, []];
    }
    if ((m = /^INSERT INTO `?(\w+)`? SET \?$/i.exec(sql))) return insert(m[1], params[0]);
    if ((m = /^INSERT INTO `?(\w+)`? \(([^)]+)\) VALUES \(([^)]+)\)$/i.exec(sql))) {
      const keys = m[2].split(',').map(unquote), entries = tokens(m[3], params);
      const vals = entries.filter(t => t.value !== ',' || t.literal).map(t => t.value);
      if (keys.length !== vals.length) throw new Error('INSERT columns / values ไม่เท่ากัน');
      return insert(m[1], Object.fromEntries(keys.map((key,i) => [key, vals[i]])));
    }
    if ((m = /^UPDATE `?(\w+)`? SET (.+?) WHERE (.+)$/i.exec(sql))) {
      const name = m[1]; let data, index = 0;
      if (m[2] === '?') { data = params[0]; index = 1; }
      else {
        data = {};
        for (const assignment of m[2].split(',')) {
          const part = /^`?(\w+)`?\s*=\s*(.+)$/.exec(assignment.trim());
          if (!part) throw new Error('UPDATE assignment ไม่รองรับ');
          const value = tokens(part[2], params.slice(index))[0]; index += (part[2].match(/\?/g) || []).length;
          if (!value.literal) throw new Error('UPDATE expression ไม่รองรับ');
          data[part[1]] = value.value;
        }
      }
      validate(name,data);
      const match = predicate(m[3],params.slice(index)); let affectedRows = 0;
      for (const row of table(name)) if (match(row)) { Object.assign(row,clone(data)); affectedRows++; }
      return [{affectedRows,changedRows:affectedRows},[]];
    }
    if ((m = /^DELETE FROM `?(\w+)`? WHERE (.+)$/i.exec(sql))) {
      const name = m[1], match = predicate(m[2],params), rows = table(name), removing = rows.filter(match);
      if (name === 'countries' && removing.some(row => tables.cities.some(city => city.country_id === row.id))) {
        throw Object.assign(new Error('Cannot delete a parent row: foreign key constraint fails'), {code:'ER_ROW_IS_REFERENCED_2'});
      }
      tables[name] = rows.filter(row => !match(row)); return [{affectedRows:removing.length},[]];
    }
    throw new Error(`SQL นี้ยังไม่รองรับในฐานข้อมูลจำลอง กรุณาใช้โหมด Node/MySQL จริง: ${sql}`);
  }
  function insert(name, source) {
    if (!source || typeof source !== 'object') throw new Error('INSERT SET ต้องส่ง object');
    validate(name,source);
    const required = name === 'countries' ? ['country_code','name','continent','region','surface_area','population'] : ['name','country_id','district','population'];
    for (const key of required) if (source[key] == null) throw Object.assign(new Error(`Field '${key}' doesn't have a default value`), {code:'ER_NO_DEFAULT_FOR_FIELD'});
    if (name === 'cities' && !tables.countries.some(c => c.id == source.country_id)) throw Object.assign(new Error('Foreign key not found'),{code:'ER_NO_REFERENCED_ROW_2'});
    const rows = table(name), id = source.id ?? Math.max(0,...rows.map(r => r.id)) + 1;
    if (rows.some(r => r.id == id)) throw Object.assign(new Error('Duplicate primary key'),{code:'ER_DUP_ENTRY'});
    rows.push({id, ...(name === 'countries' ? {head_of_state:null} : {is_capital:0}),created_at:'2024-01-01 00:00:00',...clone(source)});
    return [{insertId:id,affectedRows:1},[]];
  }
  const pool = { query, execute:query, end:async()=>{}, getConnection:async()=>pool, release:()=>{} };
  return {pool,snapshot:()=>clone(tables),reset:()=>{tables=clone(seed);}};
}
