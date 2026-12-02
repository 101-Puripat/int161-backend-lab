param([string]$RepositoryName = 'int161-backend-lab')
$ErrorActionPreference = 'Stop'
$projectRoot = [IO.Path]::GetFullPath((Join-Path $PSScriptRoot '..'))
if ($RepositoryName -notmatch '^[a-zA-Z0-9][a-zA-Z0-9._-]*$') { throw 'Invalid repository name.' }
Set-Location -LiteralPath $projectRoot
foreach ($name in @('gh', 'git', 'node', 'npm')) {
  if (-not (Get-Command $name -ErrorAction SilentlyContinue)) { throw "Install $name before publishing." }
}
Write-Host 'Checking GitHub connection...' -ForegroundColor Cyan
$githubLogin = & gh api user --jq .login
if ($LASTEXITCODE -ne 0 -or -not $githubLogin) {
  throw 'GitHub is unavailable. In this terminal, run: gh auth login -h github.com; then rerun this script.'
}
$githubLogin = $githubLogin.Trim()
$repositoryFullName = "$githubLogin/$RepositoryName"
Write-Host "Publishing public practice repository: $repositoryFullName" -ForegroundColor Cyan
Write-Host 'Only the practice application is published. Personal course archives are not included.'

& npm test
if ($LASTEXITCODE -ne 0) { throw 'Tests failed; publishing stopped.' }
& npm run build
if ($LASTEXITCODE -ne 0) { throw 'Build failed; publishing stopped.' }
if (-not (Test-Path -LiteralPath (Join-Path $projectRoot '.git'))) {
  & git init -b main
  if ($LASTEXITCODE -ne 0) { throw 'Git init failed.' }
}
$originUrl = & git config --get remote.origin.url
if ($originUrl -and $originUrl -notmatch ('github\.com[:/]' + [regex]::Escape($repositoryFullName) + '(\.git)?$')) {
  throw "This checkout already has a different remote: $originUrl. No repository was changed."
}
if (-not $originUrl) {
  $ErrorActionPreference = 'Continue'
  & gh repo view $repositoryFullName --json name --jq .name 2>$null | Out-Null
  $repositoryExists = $LASTEXITCODE -eq 0
  $ErrorActionPreference = 'Stop'
  if ($repositoryExists) { throw "Repository $repositoryFullName already exists. Choose a new name using -RepositoryName to avoid overwriting existing work." }
}
& git add --all
if ($LASTEXITCODE -ne 0) { throw 'Git staging failed.' }
& git diff --cached --quiet
if ($LASTEXITCODE -ne 0) {
  $commitName = & git config user.name
  $commitEmail = & git config user.email
  if (-not $commitName) { $commitName = $githubLogin }
  if (-not $commitEmail) { $commitEmail = "$githubLogin@users.noreply.github.com" }
  & git -c "user.name=$commitName" -c "user.email=$commitEmail" commit -m 'Build INT161 backend practice workbench with executable grading'
  if ($LASTEXITCODE -ne 0) { throw 'Git commit failed.' }
}
if (-not $originUrl) {
  & gh repo create $repositoryFullName --public --source $projectRoot --remote origin --push --description 'INT161 Backend practice: multi-file editor, API checks, midterm grading and Thai learning guides'
  if ($LASTEXITCODE -ne 0) { throw 'Repository creation/push failed. Check GitHub access before retrying.' }
} else {
  & git push -u origin main
  if ($LASTEXITCODE -ne 0) { throw 'Git push failed.' }
}

$ErrorActionPreference = 'Continue'
$pagesState = & gh api "repos/$repositoryFullName/pages" --jq .build_type 2>$null
$pagesExists = $LASTEXITCODE -eq 0
$ErrorActionPreference = 'Stop'
if ($pagesExists) {
  if ($pagesState -ne 'workflow') {
    & gh api --method PUT "repos/$repositoryFullName/pages" -f build_type=workflow --silent
    if ($LASTEXITCODE -ne 0) { throw 'Could not set GitHub Pages to GitHub Actions.' }
  }
} else {
  & gh api --method POST "repos/$repositoryFullName/pages" -f build_type=workflow --silent
  if ($LASTEXITCODE -ne 0) { throw 'Could not enable GitHub Pages. Check repository administration permissions.' }
}
Write-Host "Repository: https://github.com/$repositoryFullName" -ForegroundColor Green
$headSha = & git rev-parse HEAD
$workflowRun = $null
for ($attempt = 0; $attempt -lt 10; $attempt++) {
  $runJson = & gh run list --repo $repositoryFullName --workflow pages.yml --branch main --limit 10 --json databaseId,headSha
  if ($LASTEXITCODE -eq 0) {
    $workflowRun = @($runJson | ConvertFrom-Json) | Where-Object { $_.headSha -eq $headSha } | Select-Object -First 1
    if ($workflowRun) { break }
  }
  Start-Sleep -Seconds 2
}
if (-not $workflowRun) { throw "No deployment workflow found yet. Check https://github.com/$repositoryFullName/actions" }
& gh run watch $workflowRun.databaseId --repo $repositoryFullName --exit-status
if ($LASTEXITCODE -ne 0) { throw "Deployment failed. Read the workflow logs: https://github.com/$repositoryFullName/actions/runs/$($workflowRun.databaseId)" }
$pagesUrl = & gh api "repos/$repositoryFullName/pages" --jq .html_url
if ($LASTEXITCODE -eq 0) { Write-Host "GitHub Pages: $pagesUrl" -ForegroundColor Green }
Write-Host 'GitHub Pages deployment finished successfully.' -ForegroundColor Green
