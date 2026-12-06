-- Create User 1 and Database 1
CREATE USER pool_svc WITH PASSWORD '12345678';
CREATE DATABASE pool_db OWNER pool_svc;
\connect pool_db
GRANT ALL ON SCHEMA public TO pool_svc;
ALTER SCHEMA public OWNER TO pool_svc;

-- Create User 2 and Database 2
CREATE USER trust_circle_svc WITH PASSWORD '12345678';
CREATE DATABASE trust_circle_db OWNER trust_circle_svc;
\connect trust_circle_db
GRANT ALL ON SCHEMA public TO trust_circle_svc;
ALTER SCHEMA public OWNER TO trust_circle_svc;

-- Create User 3 and Database 3
CREATE USER loan_svc WITH PASSWORD '7804';
CREATE DATABASE loan_db OWNER loan_svc;
\connect loan_db
GRANT ALL ON SCHEMA public TO loan_svc;
ALTER SCHEMA public OWNER TO loan_svc;