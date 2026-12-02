-- Training fixtures from the supplied INT161 exam. Historical sample values, not current country facts.
-- ====================================================================
-- Database Schema for Node.js + Express.js RESTful API Practice Exam
-- Domain: World Countries & Cities Service
-- Note: NO UNIQUE CONSTRAINT on country_code and name in countries table
--       (Students must write code to validate and reject duplicates)
-- ====================================================================

-- 1. Create database if not exists
CREATE DATABASE IF NOT EXISTS world_db
  DEFAULT CHARACTER SET utf8mb4
  DEFAULT COLLATE utf8mb4_unicode_ci;

USE world_db;

-- 2. Drop existing tables in correct order (child table first)
DROP TABLE IF EXISTS cities;
DROP TABLE IF EXISTS countries;

-- 3. Create 'countries' table
-- NOTE: Intentionally NO UNIQUE constraint on country_code and name
-- to require students to implement code-level duplicate checks!
CREATE TABLE countries (
    id INT AUTO_INCREMENT PRIMARY KEY,
    country_code VARCHAR(3) NOT NULL,        -- e.g. 'THA', 'JPN', 'USA' (NO UNIQUE in DB)
    name VARCHAR(100) NOT NULL,              -- e.g. 'Thailand', 'Japan' (NO UNIQUE in DB)
    continent VARCHAR(50) NOT NULL,          -- e.g. 'Asia', 'Europe', 'North America', etc.
    region VARCHAR(100) NOT NULL,            -- e.g. 'Southeast Asia', 'Eastern Asia'
    surface_area DECIMAL(12, 2) NOT NULL,    -- in square kilometers
    population BIGINT NOT NULL,              -- national population
    head_of_state VARCHAR(100),              -- e.g. 'King Rama X', 'President'
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 4. Create 'cities' table
CREATE TABLE cities (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL,              -- e.g. 'Bangkok', 'Tokyo'
    country_id INT NOT NULL,                 -- Foreign Key to countries(id)
    district VARCHAR(100) NOT NULL,          -- e.g. 'Bangkok', 'Kanto', 'California'
    population INT NOT NULL,                 -- city population
    is_capital BOOLEAN NOT NULL DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_cities_country FOREIGN KEY (country_id) REFERENCES countries(id) ON DELETE RESTRICT ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 5. Create Indexes for query & search performance
CREATE INDEX idx_countries_continent ON countries(continent);
CREATE INDEX idx_countries_code ON countries(country_code);
CREATE INDEX idx_countries_name ON countries(name);
CREATE INDEX idx_cities_country_id ON cities(country_id);
CREATE INDEX idx_cities_is_capital ON cities(is_capital);

-- ====================================================================
-- Test Seed Data for World Countries & Cities Practice Exam
-- Entities: countries (25 records), cities (83 records)
-- ====================================================================

USE world_db;

SET FOREIGN_KEY_CHECKS = 0;
TRUNCATE TABLE cities;
TRUNCATE TABLE countries;
SET FOREIGN_KEY_CHECKS = 1;

-- --------------------------------------------------------------------
-- 1. Countries Seed Data (25 Records)
-- --------------------------------------------------------------------
INSERT INTO countries (id, country_code, name, continent, region, surface_area, population, head_of_state, created_at) VALUES
(1, 'THA', 'Thailand', 'Asia', 'Southeast Asia', 513120.00, 71600000, 'King Maha Vajiralongkorn', '2024-01-01 00:00:00'),
(2, 'JPN', 'Japan', 'Asia', 'Eastern Asia', 377975.00, 125120000, 'Emperor Naruhito', '2024-01-01 00:00:00'),
(3, 'KOR', 'South Korea', 'Asia', 'Eastern Asia', 100210.00, 51740000, 'President Yoon Suk-yeol', '2024-01-01 00:00:00'),
(4, 'SGP', 'Singapore', 'Asia', 'Southeast Asia', 728.60, 5920000, 'President Tharman Shanmugaratnam', '2024-01-01 00:00:00'),
(5, 'VNM', 'Vietnam', 'Asia', 'Southeast Asia', 331212.00, 98180000, 'President To Lam', '2024-01-01 00:00:00'),
(6, 'MYS', 'Malaysia', 'Asia', 'Southeast Asia', 330803.00, 33940000, 'King Ibrahim Iskandar', '2024-01-01 00:00:00'),
(7, 'CHN', 'China', 'Asia', 'Eastern Asia', 9596961.00, 1409670000, 'President Xi Jinping', '2024-01-01 00:00:00'),
(8, 'IND', 'India', 'Asia', 'Southern Asia', 3287263.00, 1428620000, 'President Droupadi Murmu', '2024-01-01 00:00:00'),
(9, 'GBR', 'United Kingdom', 'Europe', 'British Islands', 242495.00, 67730000, 'King Charles III', '2024-01-01 00:00:00'),
(10, 'FRA', 'France', 'Europe', 'Western Europe', 551695.00, 67970000, 'President Emmanuel Macron', '2024-01-01 00:00:00'),
(11, 'DEU', 'Germany', 'Europe', 'Western Europe', 357022.00, 84360000, 'President Frank-Walter Steinmeier', '2024-01-01 00:00:00'),
(12, 'ITA', 'Italy', 'Europe', 'Southern Europe', 301340.00, 58870000, 'President Sergio Mattarella', '2024-01-01 00:00:00'),
(13, 'ESP', 'Spain', 'Europe', 'Southern Europe', 505990.00, 47780000, 'King Felipe VI', '2024-01-01 00:00:00'),
(14, 'NLD', 'Netherlands', 'Europe', 'Western Europe', 41543.00, 17700000, 'King Willem-Alexander', '2024-01-01 00:00:00'),
(15, 'CHE', 'Switzerland', 'Europe', 'Western Europe', 41285.00, 8780000, 'President Viola Amherd', '2024-01-01 00:00:00'),
(16, 'USA', 'United States', 'North America', 'North America', 9833517.00, 333290000, 'President Joe Biden', '2024-01-01 00:00:00'),
(17, 'CAN', 'Canada', 'North America', 'North America', 9984670.00, 38930000, 'King Charles III', '2024-01-01 00:00:00'),
(18, 'BRA', 'Brazil', 'South America', 'South America', 8515767.00, 215310000, 'President Luiz Inacio Lula da Silva', '2024-01-01 00:00:00'),
(19, 'ARG', 'Argentina', 'South America', 'South America', 2780400.00, 46230000, 'President Javier Milei', '2024-01-01 00:00:00'),
(20, 'AUS', 'Australia', 'Oceania', 'Australia and New Zealand', 7692024.00, 26000000, 'King Charles III', '2024-01-01 00:00:00'),
(21, 'NZL', 'New Zealand', 'Oceania', 'Australia and New Zealand', 270467.00, 5120000, 'King Charles III', '2024-01-01 00:00:00'),
(22, 'EGY', 'Egypt', 'Africa', 'Northern Africa', 1002450.00, 109300000, 'President Abdel Fattah el-Sisi', '2024-01-01 00:00:00'),
(23, 'ZAF', 'South Africa', 'Africa', 'Southern Africa', 1221037.00, 59890000, 'President Cyril Ramaphosa', '2024-01-01 00:00:00'),
(24, 'KEN', 'Kenya', 'Africa', 'Eastern Africa', 580367.00, 54030000, 'President William Ruto', '2024-01-01 00:00:00'),
(25, 'VAT', 'Holy See', 'Europe', 'Southern Europe', 0.49, 764, 'Pope Francis', '2024-01-01 00:00:00');

-- --------------------------------------------------------------------
-- 2. Cities Seed Data (83 Records)
-- --------------------------------------------------------------------
INSERT INTO cities (id, name, country_id, district, population, is_capital, created_at) VALUES
(1, 'Bangkok', 1, 'Bangkok', 10539000, TRUE, '2024-01-01 00:00:00'),
(2, 'Chiang Mai', 1, 'Chiang Mai', 1270000, FALSE, '2024-01-01 00:00:00'),
(3, 'Phuket', 1, 'Phuket', 416000, FALSE, '2024-01-01 00:00:00'),
(4, 'Pattaya', 1, 'Chon Buri', 320000, FALSE, '2024-01-01 00:00:00'),
(5, 'Khon Kaen', 1, 'Khon Kaen', 120000, FALSE, '2024-01-01 00:00:00'),
(6, 'Tokyo', 2, 'Tokyo-to', 13960000, TRUE, '2024-01-01 00:00:00'),
(7, 'Osaka', 2, 'Osaka-fu', 2750000, FALSE, '2024-01-01 00:00:00'),
(8, 'Kyoto', 2, 'Kyoto-fu', 1460000, FALSE, '2024-01-01 00:00:00'),
(9, 'Yokohama', 2, 'Kanagawa', 3770000, FALSE, '2024-01-01 00:00:00'),
(10, 'Sapporo', 2, 'Hokkaido', 1970000, FALSE, '2024-01-01 00:00:00'),
(11, 'Seoul', 3, 'Seoul Teugbyeolsi', 9740000, TRUE, '2024-01-01 00:00:00'),
(12, 'Busan', 3, 'Busan Gwang-yeogsi', 3410000, FALSE, '2024-01-01 00:00:00'),
(13, 'Incheon', 3, 'Incheon Gwang-yeogsi', 2950000, FALSE, '2024-01-01 00:00:00'),
(14, 'Daegu', 3, 'Daegu Gwang-yeogsi', 2430000, FALSE, '2024-01-01 00:00:00'),
(15, 'Singapore', 4, 'Singapore', 5920000, TRUE, '2024-01-01 00:00:00'),
(16, 'Hanoi', 5, 'Ha Noi', 8050000, TRUE, '2024-01-01 00:00:00'),
(17, 'Ho Chi Minh City', 5, 'Thanh Pho Ho Chi Minh', 8990000, FALSE, '2024-01-01 00:00:00'),
(18, 'Da Nang', 5, 'Da Nang', 1130000, FALSE, '2024-01-01 00:00:00'),
(19, 'Hai Phong', 5, 'Hai Phong', 2020000, FALSE, '2024-01-01 00:00:00'),
(20, 'Kuala Lumpur', 6, 'Wilayah Persekutuan', 1980000, TRUE, '2024-01-01 00:00:00'),
(21, 'George Town', 6, 'Pulau Pinang', 708000, FALSE, '2024-01-01 00:00:00'),
(22, 'Johor Bahru', 6, 'Johor', 497000, FALSE, '2024-01-01 00:00:00'),
(23, 'Beijing', 7, 'Beijing', 21540000, TRUE, '2024-01-01 00:00:00'),
(24, 'Shanghai', 7, 'Shanghai', 24870000, FALSE, '2024-01-01 00:00:00'),
(25, 'Guangzhou', 7, 'Guangdong', 18680000, FALSE, '2024-01-01 00:00:00'),
(26, 'Shenzhen', 7, 'Guangdong', 17560000, FALSE, '2024-01-01 00:00:00'),
(27, 'New Delhi', 8, 'Delhi', 32900000, TRUE, '2024-01-01 00:00:00'),
(28, 'Mumbai', 8, 'Maharashtra', 20960000, FALSE, '2024-01-01 00:00:00'),
(29, 'Bengaluru', 8, 'Karnataka', 13190000, FALSE, '2024-01-01 00:00:00'),
(30, 'London', 9, 'Greater London', 8982000, TRUE, '2024-01-01 00:00:00'),
(31, 'Manchester', 9, 'Greater Manchester', 553000, FALSE, '2024-01-01 00:00:00'),
(32, 'Birmingham', 9, 'West Midlands', 1144000, FALSE, '2024-01-01 00:00:00'),
(33, 'Edinburgh', 9, 'Scotland', 548000, FALSE, '2024-01-01 00:00:00'),
(34, 'Paris', 10, 'Ile-de-France', 2161000, TRUE, '2024-01-01 00:00:00'),
(35, 'Marseille', 10, 'Provence-Alpes-Cote d Azur', 870000, FALSE, '2024-01-01 00:00:00'),
(36, 'Lyon', 10, 'Auvergne-Rhone-Alpes', 522000, FALSE, '2024-01-01 00:00:00'),
(37, 'Nice', 10, 'Provence-Alpes-Cote d Azur', 342000, FALSE, '2024-01-01 00:00:00'),
(38, 'Berlin', 11, 'Berlin', 3645000, TRUE, '2024-01-01 00:00:00'),
(39, 'Munich', 11, 'Bayern', 1472000, FALSE, '2024-01-01 00:00:00'),
(40, 'Frankfurt', 11, 'Hessen', 753000, FALSE, '2024-01-01 00:00:00'),
(41, 'Hamburg', 11, 'Hamburg', 1841000, FALSE, '2024-01-01 00:00:00'),
(42, 'Rome', 12, 'Lazio', 2873000, TRUE, '2024-01-01 00:00:00'),
(43, 'Milan', 12, 'Lombardia', 1366000, FALSE, '2024-01-01 00:00:00'),
(44, 'Florence', 12, 'Toscana', 382000, FALSE, '2024-01-01 00:00:00'),
(45, 'Naples', 12, 'Campania', 962000, FALSE, '2024-01-01 00:00:00'),
(46, 'Madrid', 13, 'Madrid', 3223000, TRUE, '2024-01-01 00:00:00'),
(47, 'Barcelona', 13, 'Cataluna', 1620000, FALSE, '2024-01-01 00:00:00'),
(48, 'Valencia', 13, 'Valencia', 791000, FALSE, '2024-01-01 00:00:00'),
(49, 'Seville', 13, 'Andalucia', 688000, FALSE, '2024-01-01 00:00:00'),
(50, 'Amsterdam', 14, 'Noord-Holland', 872000, TRUE, '2024-01-01 00:00:00'),
(51, 'Rotterdam', 14, 'Zuid-Holland', 651000, FALSE, '2024-01-01 00:00:00'),
(52, 'The Hague', 14, 'Zuid-Holland', 548000, FALSE, '2024-01-01 00:00:00'),
(53, 'Bern', 15, 'Bern', 133000, TRUE, '2024-01-01 00:00:00'),
(54, 'Zurich', 15, 'Zurich', 415000, FALSE, '2024-01-01 00:00:00'),
(55, 'Geneva', 15, 'Geneve', 201000, FALSE, '2024-01-01 00:00:00'),
(56, 'Washington D.C.', 16, 'District of Columbia', 689545, TRUE, '2024-01-01 00:00:00'),
(57, 'New York City', 16, 'New York', 8336817, FALSE, '2024-01-01 00:00:00'),
(58, 'Los Angeles', 16, 'California', 3822238, FALSE, '2024-01-01 00:00:00'),
(59, 'Chicago', 16, 'Illinois', 2665039, FALSE, '2024-01-01 00:00:00'),
(60, 'San Francisco', 16, 'California', 808437, FALSE, '2024-01-01 00:00:00'),
(61, 'Ottawa', 17, 'Ontario', 994837, TRUE, '2024-01-01 00:00:00'),
(62, 'Toronto', 17, 'Ontario', 2794356, FALSE, '2024-01-01 00:00:00'),
(63, 'Vancouver', 17, 'British Columbia', 662248, FALSE, '2024-01-01 00:00:00'),
(64, 'Montreal', 17, 'Quebec', 1762949, FALSE, '2024-01-01 00:00:00'),
(65, 'Brasilia', 18, 'Distrito Federal', 3055149, TRUE, '2024-01-01 00:00:00'),
(66, 'Sao Paulo', 18, 'Sao Paulo', 12396372, FALSE, '2024-01-01 00:00:00'),
(67, 'Rio de Janeiro', 18, 'Rio de Janeiro', 6775561, FALSE, '2024-01-01 00:00:00'),
(68, 'Buenos Aires', 19, 'Distrito Federal', 3120612, TRUE, '2024-01-01 00:00:00'),
(69, 'Cordoba', 19, 'Cordoba', 1391000, FALSE, '2024-01-01 00:00:00'),
(70, 'Canberra', 20, 'Australian Capital Territory', 456652, TRUE, '2024-01-01 00:00:00'),
(71, 'Sydney', 20, 'New South Wales', 5312163, FALSE, '2024-01-01 00:00:00'),
(72, 'Melbourne', 20, 'Victoria', 5078193, FALSE, '2024-01-01 00:00:00'),
(73, 'Brisbane', 20, 'Queensland', 2560700, FALSE, '2024-01-01 00:00:00'),
(74, 'Wellington', 21, 'Wellington', 212700, TRUE, '2024-01-01 00:00:00'),
(75, 'Auckland', 21, 'Auckland', 1470100, FALSE, '2024-01-01 00:00:00'),
(76, 'Cairo', 22, 'Al-Qahirah', 9539673, TRUE, '2024-01-01 00:00:00'),
(77, 'Alexandria', 22, 'Al-Iskandariyah', 5200000, FALSE, '2024-01-01 00:00:00'),
(78, 'Pretoria', 23, 'Gauteng', 741651, TRUE, '2024-01-01 00:00:00'),
(79, 'Cape Town', 23, 'Western Cape', 433688, FALSE, '2024-01-01 00:00:00'),
(80, 'Johannesburg', 23, 'Gauteng', 4434827, FALSE, '2024-01-01 00:00:00'),
(81, 'Nairobi', 24, 'Nairobi Area', 4397073, TRUE, '2024-01-01 00:00:00'),
(82, 'Mombasa', 24, 'Coast', 1208333, FALSE, '2024-01-01 00:00:00'),
(83, 'Vatican City', 25, 'Vatican', 764, TRUE, '2024-01-01 00:00:00');
