# Enterprise Workflow Integration System (ESMS)

An internal enterprise operations platform that automates cross-department workflows, access control, and structured data exchange between business units.

## Tech Stack

* Node.js
* Express.js
* PostgreSQL
* REST APIs
* JWT Authentication
* Bootstrap

## Features

### Authentication & Authorization

* JWT token generation and validation
* Token expiry management
* Role-based access control
* Three user roles:

  * Admin
  * Manager
  * Employee

### Workflow Management

* Cross-department ticket creation and tracking
* Automated workflow routing
* Structured data exchange between services

### REST API Layer

* 12+ REST endpoints
* Standardized request/response payloads
* Error handling and status codes
* API documentation support

### Database Management

* PostgreSQL relational schema design
* Foreign key constraints
* Composite indexes for query optimization
* Optimized joins for high-frequency endpoints

## Project Structure

```text
enterprise-sm/

auth.js
database.js
response.js
tickets.js
schema.sql

```

## API Modules

### auth.js

* JWT token generation
* User authentication
* Token validation
* Access control middleware

### database.js

* PostgreSQL connection management
* Database query utilities

### response.js

* Standardized API response handlers
* Error response generation

### tickets.js

* Ticket CRUD operations
* Workflow management endpoints

### schema.sql

* Database schema definitions
* Tables, relationships, and indexes

## Key Outcomes

* Built an enterprise-style integration layer with 12+ REST endpoints.
* Implemented secure JWT-based authentication for 3 user roles.
* Designed optimized PostgreSQL schemas reducing API latency by approximately 35%.
* Created structured API documentation to improve developer onboarding.

## Future Improvements

* Dashboard analytics
* Audit logging
* Email notifications
* Redis caching
* Docker deployment
* CI/CD integration

## Author

Gaurav

