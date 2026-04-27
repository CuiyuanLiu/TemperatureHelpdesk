# Thermal Shift
Thermal Shift is a full-stack weather and temperature utility project built for quick temperature conversion and lightweight weather record management. The frontend gives users an interactive interface for converting Celsius and Fahrenheit values, viewing map-based weather information, and checking recent weather snapshots. The backend provides REST APIs for temperature conversion, service health checks, and persistent weather snapshot storage in PostgreSQL.

This project is suitable for local development, demo deployment, and full-stack practice with Java Spring Boot, React, and PostgreSQL.

## Project Purpose

The project is mainly used for:

- Converting temperatures between Celsius and Fahrenheit in real time
- Displaying weather-related UI information in a React frontend
- Reading location and weather data from external services configured in the frontend
- Saving weather snapshots into PostgreSQL through the backend API
- Querying recent weather snapshot records by client IP

## Tech Stack

#### Frontend
- React 18
- Vite 5
- JavaScript
- Mapbox GL JS
- Open-Meteo API

#### Backend
- Java 17
- Spring Boot 3.3.5
- Spring Web
- Spring Data JPA
- Spring Validation
- Maven

#### Database
- PostgreSQL

#### Process Management / Deployment
- Maven for backend build and runtime commands
- PM2 for process management of both frontend and backend

## Project Structure

```text
weather_desk/
├─ backend/                # Spring Boot backend
├─ frontend/               # React + Vite frontend
├─ start-apps.json         # PM2 process configuration
└─ README.md
```

## Backend APIs

The backend currently exposes these main endpoints:

- `GET /api/v1/health`
- `GET /api/v1/temperature-conversions?value=26&from=C&to=F`
- `POST /api/v1/weather-snapshots`
- `GET /api/v1/weather-snapshots?userip=xxx&limit=10`

## Deployment Guide

The deployment of this project should be prepared in four layers. It is strongly recommended to complete them in the same order below.

#### Layer 1. Create and Configure PostgreSQL

The backend stores weather snapshot records in PostgreSQL. Before starting the Java service, prepare a PostgreSQL database instance and a dedicated database for this project.

#### What you need

- A running PostgreSQL server
- A database name for this project
- A database user with read and write permissions
- The database host, port, username, and password

#### Example database setup

You can create the database manually in PostgreSQL. A typical example is:

```sql
CREATE DATABASE weather_deskdb;
CREATE USER weather_user WITH PASSWORD 'your_strong_password';
GRANT ALL PRIVILEGES ON DATABASE weather_deskdb TO weather_user;
```

#### Important notes

- The default backend configuration points to `jdbc:postgresql://localhost:5432/hsbc_training`
- If your database name, port, username, or password is different, you must update the backend configuration accordingly
- The application uses `spring.jpa.hibernate.ddl-auto=update`, so Spring Boot will automatically update tables based on entity definitions after the application connects successfully
- The main table used by this project is `weather_snapshots`

#### Layer 2. Create and Fill in the Java `application.properties`

The backend runtime configuration is stored in [application.properties](/c:/Projects/java/weather_desk/backend/src/main/resources/application.properties). This file controls the Spring Boot application name, server port, PostgreSQL connection, and JPA behavior.

Create the file if it does not exist, then fill it with values that match your environment.

#### Recommended example

```properties
spring.application.name=temperature-converter
server.port=8080

# PostgreSQL configuration
spring.datasource.url=jdbc:postgresql://localhost:5432/weather_deskdb
spring.datasource.username=weather_user
spring.datasource.password=your_strong_password
spring.datasource.driver-class-name=org.postgresql.Driver

# JPA / Hibernate configuration
spring.jpa.hibernate.ddl-auto=update
spring.jpa.show-sql=true
spring.jpa.properties.hibernate.format_sql=true
```

#### What each property means

- `spring.application.name`: logical service name used by Spring Boot
- `server.port`: backend listening port, default is `8080`
- `spring.datasource.url`: full PostgreSQL JDBC connection string
- `spring.datasource.username`: PostgreSQL login username
- `spring.datasource.password`: PostgreSQL login password
- `spring.datasource.driver-class-name`: PostgreSQL JDBC driver class
- `spring.jpa.hibernate.ddl-auto`: controls table synchronization strategy
- `spring.jpa.show-sql`: enables SQL logging in the console
- `spring.jpa.properties.hibernate.format_sql`: formats SQL output for readability

#### Current backend behavior

- The backend supports environment variable overrides for the database connection:
  - `SPRING_DATASOURCE_URL`
  - `SPRING_DATASOURCE_USERNAME`
  - `SPRING_DATASOURCE_PASSWORD`
- If these environment variables are not provided, Spring Boot will fall back to the values inside `application.properties`
- The current CORS configuration allows frontend access from `http://localhost:5173`

If you deploy the frontend on a different host or port, also update the allowed origin in [WebConfig.java](/c:/Projects/java/weather_desk/backend/src/main/java/com/temperatureconverter/config/WebConfig.java).

#### Layer 3. Configure the Frontend API Access through `.env.dev`

The frontend reads runtime API addresses and third-party service URLs from `frontend/.env.dev`. This file is required because the React application uses Vite environment variables to decide where to send API requests.

Create or update `frontend/.env.dev` with the correct backend address and external service configuration.

#### Recommended example

```env
VITE_BACKEND_BASE_URL=http://localhost:8080
VITE_CONVERT_API_PATH=/api/v1/temperature-conversions
VITE_WEATHER_SNAPSHOTS_API_PATH=/api/v1/weather-snapshots
VITE_SNAPSHOT_USER_ID=u001
VITE_MAPBOX_TOKEN=your_mapbox_token
VITE_MAPBOX_GEOCODING_URL=https://api.mapbox.com/geocoding/v5/mapbox.places
VITE_OPEN_METEO_URL=https://api.open-meteo.com/v1/forecast
VITE_GATHER_IP_URL=https://api.ipify.org?format=json
```

#### What each variable does

- `VITE_BACKEND_BASE_URL`: backend root URL used by the frontend, usually `http://localhost:8080`
- `VITE_CONVERT_API_PATH`: API path for temperature conversion
- `VITE_WEATHER_SNAPSHOTS_API_PATH`: API path for saving and reading weather snapshots
- `VITE_SNAPSHOT_USER_ID`: frontend user identifier used when saving snapshots
- `VITE_MAPBOX_TOKEN`: Mapbox token required for geocoding and map rendering
- `VITE_MAPBOX_GEOCODING_URL`: Mapbox geocoding service endpoint
- `VITE_OPEN_METEO_URL`: Open-Meteo weather service endpoint
- `VITE_GATHER_IP_URL`: public IP lookup endpoint used by the frontend

#### Important notes

- The frontend development server runs on port `5173`
- Vite is configured to proxy `/api` requests to `VITE_BACKEND_BASE_URL`
- If the backend address changes, update `VITE_BACKEND_BASE_URL`
- If `VITE_MAPBOX_TOKEN` is missing, map-related functionality will not work correctly
- For production deployment, make sure the values in `.env.dev` point to your real backend domain or server address

#### Layer 4. Build with Maven and Start Frontend and Backend with PM2

After the database, backend properties, and frontend environment configuration are ready, you can build and start the full project.

#### 1. Build the backend with Maven

Run the following command inside the `backend` directory:

```bash
mvn clean package
```

This command will:

- Download dependencies
- Compile the Java source code
- Run the Maven build lifecycle
- Produce the backend artifact

#### 2. Install frontend dependencies

Run the following command inside the `frontend` directory:

```bash
npm install
```

#### 3. Start both applications with PM2

The repository already contains a PM2 configuration file: [start-apps.json](/c:/Projects/java/weather_desk/start-apps.json)

Start the services from the project root:

```bash
pm2 start start-apps.json
```

#### PM2 configuration summary

- `weather-backend`
  - Working directory: `./backend`
  - Start command: `mvn spring-boot:run`
- `weather-frontend`
  - Working directory: `./frontend`
  - Start command: `npm run dev`

#### 4. Check process status

```bash
pm2 list
pm2 logs weather-backend
pm2 logs weather-frontend
```

#### 5. Access addresses

- Frontend: `http://localhost:5173`
- Backend: `http://localhost:8080`
- Health check: `http://localhost:8080/api/v1/health`

## Suggested Full Deployment Flow

For a clean deployment, use this order:

1. Install PostgreSQL and create the target database and user
2. Create and verify `backend/src/main/resources/application.properties`
3. Create and verify `frontend/.env.dev`
4. Run `mvn clean package` in `backend`
5. Run `npm install` in `frontend`
6. Start both services with `pm2 start start-apps.json`
7. Verify frontend access and backend health API

## Development Notes

- Backend default port: `8080`
- Frontend default port: `5173`
- Backend CORS currently allows `http://localhost:5173`
- PostgreSQL is required for weather snapshot persistence
- External services such as Mapbox and Open-Meteo are configured from the frontend environment file

## Troubleshooting

#### Backend cannot connect to PostgreSQL

Check the following:

- PostgreSQL service is running
- Database name is correct
- Username and password are correct
- Port `5432` is reachable
- `spring.datasource.url` is valid

#### Frontend cannot call backend APIs

Check the following:

- `VITE_BACKEND_BASE_URL` points to the correct backend address
- The backend is actually running on the expected port
- The backend CORS configuration allows the frontend origin
- The API path values in `.env.dev` match the backend controller mappings

#### PM2 cannot start the services

Check the following:

- `pm2` is installed globally
- `mvn` is available in the server environment
- `npm` is available in the server environment
- The paths in `start-apps.json` are valid for your deployment machine

If you deploy on Linux, confirm that the backend PM2 script path `/usr/bin/mvn` matches the real Maven 

## A suggestion for the .env configuration:
---
```bash
VITE_BACKEND_BASE_URL=http://localhost:8080
VITE_CONVERT_API_PATH=/api/v1/temperature-conversions
VITE_WEATHER_SNAPSHOTS_API_PATH=/api/v1/weather-snapshots
VITE_SNAPSHOT_USER_ID=u001
VITE_MAPBOX_TOKEN=
VITE_MAPBOX_GEOCODING_URL=https://api.mapbox.com/geocoding/v5/mapbox.places
VITE_OPEN_METEO_URL=https://api.open-meteo.com/v1/forecast
VITE_GATHER_IP_URL=https://api.ipify.org?format=json
```
##executable path on your server.
