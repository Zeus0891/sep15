# SEP15 - Multi-Tenant Construction Management Platform

A comprehensive multi-tenant construction management platform built with Node.js, Express, and Prisma.

## 🏗️ Architecture

This platform implements a sophisticated multi-tenant architecture with three distinct scopes:

- **[Global]**: Shared data across all tenants (catalogs, integration providers, tax rates, etc.)
- **[Tenant]**: Tenant-isolated data (most operational entities)
- **[Hybrid]**: Top-level transactional documents that can be reconciled/analyzed cross-tenant

## 📁 Project Structure

```
├── prisma/                    # Database schema files
│   ├── schema.prisma         # Main Prisma schema
│   ├── accessFirewall.prisma # Access control & security
│   ├── aiAutomation.prisma   # AI & automation features
│   ├── analyticsReporting.prisma # Analytics & reporting
│   ├── billingAR.prisma      # Billing & accounts receivable
│   ├── crm.prisma           # Customer relationship management
│   ├── estimatingSales.prisma # Estimating & sales
│   ├── expenses.prisma       # Expense management
│   ├── hrworkforce.prisma    # HR & workforce management
│   ├── identityrbac.prisma   # Identity & role-based access control
│   ├── inventoryAssets.prisma # Inventory & asset management
│   ├── payments.prisma       # Payment processing
│   ├── platformTenant.prisma # Platform & tenant management
│   ├── projectsOperations.prisma # Project operations
│   ├── settingsCatalogs.prisma # Global settings & catalogs
│   └── ...                   # Additional modules
├── scripts/                  # Utility scripts
│   └── add-tenant-relations.js # Script to add tenant relations
├── package.json              # Dependencies & scripts
├── roadmap.md               # Project roadmap
└── implementProject.md      # Implementation specifications
```

## 🚀 Features

### Core Modules
- **Platform & Tenant Management**: Multi-tenant architecture with tenant isolation
- **Identity & RBAC**: User management, roles, permissions, and authentication
- **HR & Workforce**: Employee management, payroll, benefits, and performance
- **CRM**: Customer relationship management with accounts, contacts, and opportunities
- **Project Operations**: Project management, tasks, scheduling, and timesheets
- **Estimating & Sales**: Bid management, estimates, and sales processes
- **Billing & AR**: Invoicing, payment processing, and accounts receivable
- **Procurement & AP**: Purchase orders, vendor management, and accounts payable
- **Inventory & Assets**: Asset tracking, inventory management, and maintenance
- **Financial Ledger**: General ledger, journal entries, and tax management
- **Time & Payroll**: Time tracking, payroll processing, and compliance
- **AI & Automation**: AI-powered insights, automation, and assisted workflows
- **Analytics & Reporting**: Business intelligence, dashboards, and reporting
- **Integrations**: Third-party system integrations and data synchronization
- **Mobile Sync**: Offline-first mobile synchronization
- **Documents & Files**: File management, e-signatures, and document workflows
- **Notifications & Webhooks**: Real-time notifications and webhook management
- **Observability**: System monitoring, logging, and error tracking
- **Privacy & Compliance**: Data privacy, GDPR compliance, and legal holds
- **Fraud Shield**: Fraud detection, anomaly detection, and security controls
- **Communication**: Internal messaging, channels, and external access

## 🛠️ Technology Stack

- **Backend**: Node.js, Express.js
- **Database**: PostgreSQL with Prisma ORM
- **Authentication**: JWT with bcrypt
- **Validation**: Zod
- **Logging**: Pino
- **Security**: Helmet, CORS
- **TypeScript**: Full type safety

## 📋 Prerequisites

- Node.js (v18 or higher)
- PostgreSQL (v13 or higher)
- npm or yarn

## 🚀 Getting Started

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd sep15
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Set up environment variables**
   ```bash
   cp .env.example .env
   # Edit .env with your database credentials
   ```

4. **Set up the database**
   ```bash
   npx prisma generate
   npx prisma db push
   ```

5. **Start the development server**
   ```bash
   npm run dev
   ```

## 📊 Database Schema

The database schema is organized into multiple Prisma files for better maintainability:

- **Global Tables**: Shared across all tenants (catalogs, reference data)
- **Tenant Tables**: Isolated per tenant (operational data)
- **Hybrid Tables**: Tenant-scoped but with global unique identifiers

### Key Features:
- **Multi-tenant isolation** with proper tenant relations
- **Soft deletes** for data retention
- **Audit trails** with created/updated by tracking
- **Optimized indexing** for performance
- **UUID v7** for better performance and sortability

## 🔧 Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run add-tenant-relations` - Add missing tenant relations (dry-run)
- `npm run add-tenant-relations:write` - Add missing tenant relations (write mode)
- `npx prisma format` - Format Prisma schema files
- `npx prisma generate` - Generate Prisma client
- `npx prisma db push` - Push schema changes to database

## 📈 Roadmap

See `roadmap.md` for detailed project roadmap and feature specifications.

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## 📄 License

This project is licensed under the ISC License.

## 🆘 Support

For support and questions, please open an issue in the GitHub repository.
