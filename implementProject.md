1) Leyenda de scopes y plantillas de líneas base

Scopes

[Global]: datos compartidos por todos los tenants (catálogos, proveedores de integración, impuestos, etc.). No lleva tenantId.

[Tenant]: datos aislados por tenant (la mayoría de entidades operativas). Lleva tenantId.

[Hybrid]: documentos transaccionales top‑level que queremos reconciliar/analizar cross‑tenant (p. ej., Estimate, Project, Invoice, Payment, Expense, ChangeOrder, APBill, PurchaseOrder, CreditMemo, Account/Client, Quote). Lleva tenantId y globalId.

Regla: Los hijos de un documento hybrid son normalmente [Tenant] (no necesitan globalId), salvo que explícitamente indiquemos lo contrario.

Plantillas de líneas base (añade exactamente estas columnas ahora, sin relaciones; los tipos/enum se crearán en la fase de business fields):

BASE_GLOBAL (BG)

id (UUID v7)

status (enum ServiceStatus, default ACTIVE)

version (int, default 1)

createdAt (timestamptz now)

updatedAt (timestamptz @updatedAt)

BASE_TENANT (BT)

BG +

tenantId (UUID)

deletedAt (timestamptz, nullable)

deletedByActorId (UUID, nullable)

createdByActorId (UUID, nullable)

updatedByActorId (UUID, nullable)

BASE_HYBRID (BH)

BT +

globalId (UUID, unique a nivel global para esta entidad)

Notas para Cursor (aplícalas en todos los modelos ahora):
• No crear relaciones todavía; solo columnas base + “extras mínimas” indicadas abajo.
• Añade @@index([createdAt], type: Brin) en todas las tablas.
• Añade @@index([tenantId, status]) y @@index([tenantId, deletedAt]) en todas las Tenant/Hybrid.
• En Hybrid, añade @@unique([globalId]).
• No definas enums aún si no existen; usa String placeholder para los campos de tipo enum, los reemplazaremos en la fase 2.

2) Lista completa por módulo, con padre → hijos, scope y líneas base mínimas (extras)

Formato:
Tabla [Scope] — (Líneas base extras ahora, además de la plantilla BG/BT/BH)
Hijos: TablaHija [Scope] — (extras…)

PLATFORM / TENANT

Tenant [Global] — (name, regionCode? String)
Hijos:

TenantSettings [Tenant] — (key String, value Json?)

TenantMetrics [Tenant] — (metricKey String, metricValue Decimal?)

TenantFeatureFlag [Tenant] — (flagKey String, enabled Boolean)

TenantBillingAccount [Tenant] — (provider String, accountRef String)

TenantSubscription [Tenant] — (planCode String, statusCode String, renewAt timestamptz?)

TenantUsageRecord [Tenant] — (usageKey String, qty Decimal)

EncryptionProfile [Tenant] — (kmsKeyRef String?)

DataRetentionPolicy [Tenant] — (policyCode String, daysToRetain Int?)

NumberSequence [Tenant] — (code String, prefix String?, pattern String?, current Int, step Int, yearlyReset Boolean, lastResetAt timestamptz?)

DocumentGroup [Tenant] — (scope String, externalNumber Citext)

AuditLog [Tenant] — (entityType String, entityId UUID, action String, payload Json?)

SignatureEvent [Tenant] — (actorId UUID?, method String, ip String?, userAgent String?, evidenceHash String?)

IDENTITY & RBAC

User [Global] — (email citext, displayName String?)
Hijos:

Session [Tenant] — (userId UUID, tokenHash String, expiresAt timestamptz, ip String?, userAgent String?)

AuthFactor [Tenant] — (userId UUID, type String, secretHash String?, passkeyCredentialId String?, verifiedAt timestamptz?)

PasswordResetToken [Tenant] — (userId UUID, tokenHash String, expiresAt timestamptz, used Boolean)

ApiKey [Tenant] — (userId UUID?, keyHash String, scope String?)

UserDevice [Tenant] — (userId UUID, deviceFingerprint String, lastSeenAt timestamptz?)

Member [Tenant] — (userId UUID, userType String, title String?)
Hijos:

MemberSettings [Tenant] — (settings Json)

MemberRole [Tenant] — (roleId UUID, effectiveFrom timestamptz, effectiveTo timestamptz?)

MemberDocument [Tenant] — (fileId UUID, docType String)

Role [Tenant] — (code String, name String)

RolePermission [Tenant] — (permissionId UUID)

Permission [Global] — (code String, name String)

ServiceAccount [Tenant] — (name String, description String?)

ServiceAccountKey [Tenant] — (keyHash String, expiresAt timestamptz?)

IdentityProvider [Global] — (providerCode String, name String)

IdentityProviderConnection [Tenant] — (providerCode String, config Json)

HR / WORKFORCE (Workday/UKG-like)

Person [Global] — (legalId String?, dateOfBirth date?)
Hijos:

PersonName [Global] — (given String, family String, middle String?)

PersonAddress [Global] — (line1 String, city String, countryCode String)

PersonContactMethod [Global] — (type String, value String, preferred Boolean?)

PersonDocument [Global] — (fileId UUID, docType String)

Worker [Tenant] — (personId UUID, workerCode String?)
Hijos:

Employment [Tenant] — (hireDate date, endDate date?, employmentType String)

PositionAssignment [Tenant] — (positionId UUID, effectiveFrom timestamptz)

JobProfileAssignment [Tenant] — (jobProfileId UUID, effectiveFrom timestamptz)

CompensationPlan [Tenant] — (currency String, baseRate Decimal?)

CompensationComponent [Tenant] — (type String, amount Decimal?)

PayGroupAssignment [Tenant] — (payGroupId UUID, effectiveFrom timestamptz)

BenefitEnrollment [Tenant] — (benefitCode String, effectiveFrom timestamptz)

BenefitDependent [Tenant] — (personId UUID, relationship String)

LeaveOfAbsence [Tenant] — (leaveType String, startAt, endAt)

AbsenceBalance [Tenant] — (balanceKey String, hours Decimal)

PerformanceReview [Tenant] — (periodStart, periodEnd, rating String?)

PerformanceGoal [Tenant] — (title, targetDate?)

Certification [Tenant] — (name, issuer, expiresAt?)

TrainingEnrollment [Tenant] — (courseCode String, enrolledAt)

Position [Tenant] — (code String, title String)

PositionBudget [Tenant] — (fiscalYear Int, amount Decimal)

JobProfile [Tenant] — (code String, title String)

JobFamily [Tenant] — (code String, name String)

Grade [Tenant] — (code String, level Int)

PayGroup [Tenant] — (code String, frequency String)

PayCalendar [Tenant] — (periodStart, periodEnd, payDate)

OrgUnit [Tenant] — (type String, name String)

Department [Tenant] — (code String, name String)

CostCenter [Tenant] — (code String, name String)

Location [Tenant] — (code String, name String)

HolidayCalendar [Tenant] — (regionCode String)

CRM

Account [Hybrid] — (name String, accountNumber String?)
Hijos:

Contact [Hybrid] — (accountGlobalId UUID?, email citext?, phone String?)

AccountAddress [Tenant] — (accountId UUID, line1, city, countryCode)

Contract [Tenant] — (accountId UUID, contractNo String, startAt, endAt?)

PriceList [Global] — (code String, currency String)

PriceListItem [Global] — (itemCode String, unitPrice Decimal)

Lead [Tenant] — (source String?, email citext?)

LeadActivity [Tenant] — (activityType String, notes String?)

Opportunity [Tenant] — (accountId UUID?, stageCode String, amount Decimal?)

OpportunityStage [Tenant] — (code String, name String, order Int)

OpportunityLineItem [Tenant] — (itemCode String, qty Decimal, unitPrice Decimal)

Quote [Hybrid] — (quoteNumber String?, currency String?)

QuoteLineItem [Tenant] — (itemCode String, qty Decimal, unitPrice Decimal)

Activity [Tenant] — (type String, subject String?)

ActivityAttachment [Tenant] — (fileId UUID)

ESTIMATING / SALES

Estimate [Hybrid] — (documentGroupId UUID?, currency String?)
Hijos:

EstimateRevision [Tenant] — (rev Int, reason String?)

EstimateLineItem [Tenant] — (itemCode String?, qty Decimal?, unitPrice Decimal?)

EstimateTax [Tenant] — (taxCode String, rate Decimal)

EstimateDiscount [Tenant] — (label String, amount Decimal?)

EstimateTerm [Tenant] — (label String, text String)

EstimateAttachment [Tenant] — (fileId UUID)

EstimateApproval [Tenant] — (statusCode String, decidedAt?)

Bid [Tenant] — (bidNo String?, statusCode String)

BidInvitation [Tenant] — (inviteeEmail citext)

BidSubmission [Tenant] — (amount Decimal?, submittedAt?)

PROJECTS & OPERATIONS

Project [Hybrid] — (documentGroupId UUID?, projectNumber String?)
Hijos:

ProjectPhase [Tenant] — (name String, order Int)

WBSItem [Tenant] — (code String, name String, parentCode String?)

Task [Tenant] — (name String, statusCode String)

TaskAssignment [Tenant] — (memberId UUID, role String?)

TaskChecklistItem [Tenant] — (label String, done Boolean)

TaskDependency [Tenant] — (predecessorTaskId UUID, type String)

TaskAttachment [Tenant] — (fileId UUID)

Schedule [Tenant] — (startAt, endAt, timezone String?)

ScheduleException [Tenant] — (date, reason String?)

Timesheet [Tenant] — (memberId UUID, weekOf date)

TimesheetEntry [Tenant] — (taskId UUID?, hours Decimal, startedAt, endedAt, estimateLineItemId UUID?)

TimesheetApproval [Tenant] — (statusCode String, decidedAt?)

ProjectRisk [Tenant] — (title String, severity String?, probability String?)

ProjectIssue [Tenant] — (title String, statusCode String)

ProjectDocument [Tenant] — (fileId UUID, docType String)

ProjectExternalAccess [Tenant] — (memberId UUID, capabilityMask String)

ProjectLocation [Tenant] — (name String, lat Decimal?, lng Decimal?)

RFI [Tenant] — (subject String, statusCode String)

RFIReply [Tenant] — (message String)

Submittal [Tenant] — (title String, statusCode String)

SubmittalItem [Tenant] — (name String, statusCode String)

DailyLog [Tenant] — (forDate date, notes String?)

PunchList [Tenant] — (title String, statusCode String)

PunchListItem [Tenant] — (description String, statusCode String)

Inspection [Tenant] — (title String, statusCode String)

InspectionItem [Tenant] — (description String, statusCode String)

ProjectFinancialSnapshot [Tenant] — (snapshotAt, currency, budgetSubtotal Decimal, budgetTotal Decimal)

ProjectBudgetLine [Tenant] — (category String, baselineAmount Decimal, revisedAmount Decimal?)

CHANGE ORDERS

ChangeOrder [Hybrid] — (changeOrderNo String?, statusCode String)
Hijos:

ChangeOrderLine [Tenant] — (description String, qty Decimal?, unitPrice Decimal?)

ChangeOrderApproval [Tenant] — (statusCode String, decidedAt?)

ChangeOrderDocument [Tenant] — (fileId UUID)

BILLING & ACCOUNTS RECEIVABLE

Invoice [Hybrid] — (documentGroupId UUID?, invoiceNumber String?, currency String?)
Hijos:

InvoiceLineItem [Tenant] — (description String, qty Decimal, unitPrice Decimal, estimateLineItemId UUID?)

InvoiceTax [Tenant] — (taxCode String, rate Decimal)

InvoiceAttachment [Tenant] — (fileId UUID)

PaymentSchedule [Tenant] — (dueDate, amount Decimal)

DunningNotice [Tenant] — (level Int, sentAt?)

CreditMemo [Hybrid] — (creditMemoNumber String?, currency String?)

CreditMemoLine [Tenant] — (description String, qty Decimal, unitPrice Decimal)

PaymentTerm [Global] — (code String, name String, days Int?)

PAYMENTS (Cash In / Out)

Payment [Hybrid] — (paymentNumber String?, methodCode String?, receivedAt?)
Hijos:

PaymentApplication [Tenant] — (invoiceId UUID?, amount Decimal)

Refund [Tenant] — (amount Decimal, reason String?)

Chargeback [Tenant] — (amount Decimal, reasonCode String?)

PaymentMethodToken [Tenant] — (provider String, tokenLast4 String?)

Payout [Tenant] — (amount Decimal, processedAt?)

PROCUREMENT & ACCOUNTS PAYABLE

Vendor [Tenant] — (name String, vendorNumber String?)
Hijos:

VendorContact [Tenant] — (email citext?, phone String?)

VendorDocument [Tenant] — (fileId UUID, docType String)

RequestForQuote (RFQ) [Tenant] — (rfqNumber String?, statusCode String)

RFQLine [Tenant] — (itemCode String, qty Decimal?)

RFQResponse [Tenant] — (vendorId UUID, submittedAt?)

RFQResponseLine [Tenant] — (rfqLineId UUID, unitPrice Decimal?)

PurchaseOrder [Hybrid] — (poNumber String?, statusCode String)

PurchaseOrderLine [Tenant] — (itemCode String, qty Decimal, unitPrice Decimal)

PurchaseOrderApproval [Tenant] — (statusCode String, decidedAt?)

GoodsReceipt [Tenant] — (grNumber String?, receivedAt)

GoodsReceiptLine [Tenant] — (poLineId UUID, qtyReceived Decimal)

APBill [Hybrid] — (billNumber String?, currency String?)

APBillLine [Tenant] — (description String, qty Decimal?, unitPrice Decimal)

BillApproval [Tenant] — (statusCode String, decidedAt?)

BillPayment [Tenant] — (paymentId UUID?, amount Decimal)

EXPENSES

ExpenseReport [Hybrid] — (reportNo String?, currency String?)
Hijos:

ExpenseLine [Tenant] — (categoryCode String, amount Decimal, occurredAt)

ExpenseReceipt [Tenant] — (fileId UUID)

ExpenseApproval [Tenant] — (statusCode String, decidedAt?)

Expense [Hybrid] — (legacy/top‑level if used; amount Decimal?, occurredAt?)

INVENTORY & ASSETS

InventoryItem [Tenant] — (sku String?, serialNo String?, valuationMethod String?)

InventoryAttachment [Tenant] — (fileId UUID)

InventoryLocation [Tenant] — (type String, name String?)

InventoryBin [Tenant] — (code String, name String?)

InventoryTransaction [Tenant] — (type String, qty Decimal, fromLocationId UUID?, toLocationId UUID?, initiatorSignatureId UUID?, counterpartySignatureId UUID?, costAmount Decimal?)

InventoryAdjustment [Tenant] — (reasonCode String, qty Decimal)
InventoryReservation [Tenant] — (itemId UUID, qty Decimal, reservedUntil?)

InventoryCount [Tenant] — (countedAt, notes String?)

InventoryCountLine [Tenant] — (itemId UUID, qtyCounted Decimal)

Asset [Tenant] — (assetTag String, name String)

AssetAssignment [Tenant] — (assigneeType String, assigneeId UUID, assignedAt)

AssetMaintenance [Tenant] — (maintenanceType String, scheduledAt)

AssetDepreciation [Tenant] — (method String, startAt, salvageValue Decimal?)

AssetDocument [Tenant] — (fileId UUID)

AssetMeterReading [Tenant] — (meterCode String, value Decimal, readAt)

Inventory Zero‑Loss

LossInvestigation [Tenant] — (openedAt, statusCode String)

LossInvestigationFinding [Tenant] — (findingCode String, notes String?)

ReturnReminder [Tenant] — (dueAt, itemId UUID)

ReturnReminderAttempt [Tenant] — (sentAt, channel String)

TIME & PAYROLL

Timesheet [Tenant] — (memberId UUID, weekOf date)

TimesheetEntry [Tenant] — (taskId UUID?, hours Decimal, startedAt, endedAt, estimateLineItemId UUID?)

TimesheetApproval [Tenant] — (statusCode String, decidedAt?)

PayrollRun [Tenant] — (periodStart, periodEnd, payDate?)

PayrollItem [Tenant] — (memberId UUID, amount Decimal, typeCode String, estimateLineItemId UUID?)

PayrollTax [Tenant] — (taxCode String, amount Decimal)

PayrollAdjustment [Tenant] — (reasonCode String, amount Decimal)

PayrollPayment [Tenant] — (paymentMethod String, amount Decimal)

PayStatement [Tenant] — (statementNo String?, issuedAt?)

ClockInClockOut [Tenant] — (memberId UUID, clockInAt, clockOutAt?)

OvertimeRule [Tenant] — (ruleCode String, thresholdHours Decimal)
Allowance [Tenant] — (code String, amount Decimal?)
Deduction [Tenant] — (code String, amount Decimal?)
Reimbursement [Tenant] — (code String, amount Decimal?)

APPROVALS & CONTROLS

ApprovalRule [Tenant] — (entityType String, minAmount Decimal?, maxAmount Decimal?)
ApprovalRequest [Tenant] — (entityType String, entityId UUID, statusCode String)

ApprovalDecision [Tenant] — (stage Int, decisionCode String, decidedBy UUID, decidedAt)

ReasonCode [Tenant] — (code String, name String, category String?)

FRAUDSHIELD & DELEGATIONS

FraudPolicy [Tenant] — (name String, isActive Boolean)

FraudPolicyRule [Tenant] — (ruleType String, threshold Decimal?, scope String?)

FraudPolicyScope [Tenant] — (entityType String, entityId UUID?)

AnomalySignal [Tenant] — (signalCode String, score Decimal?)

AnomalySignalFeature [Tenant] — (featureKey String, value String?)

AnomalyCase [Tenant] — (openedAt, statusCode String)

AnomalyCaseAction [Tenant] — (actionCode String, notes String?)

DelegationGrant [Tenant] — (granteeMemberId UUID, capabilityCode String, validFrom, validTo?)

DelegationConstraint [Tenant] — (constraintType String, value String?)

COMMUNICATION & EXTERNAL ACCESS

Channel [Tenant] — (name String, visibilityCode String)

ChannelMember [Tenant] — (memberId UUID, roleCode String?)

Message [Tenant] — (channelId UUID, body Text, sentAt)

MessageAttachment [Tenant] — (fileId UUID)

MessageRead [Tenant] — (memberId UUID, readAt)

DirectChat [Tenant] — (subject String?)

DirectMessage [Tenant] — (body Text, sentAt)

DirectMessageRead [Tenant] — (memberId UUID, readAt)

ExternalShareLink [Tenant] — (tokenHash String, expiresAt?)

(Si ya usas ChatGroup/ChatMessage, puedes mantenerlos; este módulo es alternativo/extensible.)

ACCESS FIREWALL (secure sharing)

ExternalDataPolicy [Tenant] — (policyCode String, isActive Boolean)

RedactionRule [Tenant] — (targetField String, mode String)

WatermarkPolicy [Tenant] — (textTemplate String?)

ExternalShareAudit [Tenant] — (sourceType String, sourceId UUID, actorId UUID, accessedAt)

AI & ASSISTED AUTOMATION

AIPromptTemplate [Tenant] — (code String, template Text)
AIJob [Tenant] — (jobType String, statusCode String)

AIJobArtifact [Tenant] — (artifactType String, fileId UUID?)

AIInsight [Tenant] — (insightType String, payload Json)

AIInsightFeedback [Tenant] — (rating Int?, comment String?)

AIDocumentIndex [Tenant] — (indexName String, embeddingModel String?)

AIDocumentChunk [Tenant] — (content Text, vector Bytea?)

AIEmbedding [Tenant] — (ownerType String, ownerId UUID, vector Bytea)

AIPlaybook [Tenant] — (name String, description String?)

AIPlaybookStep [Tenant] — (stepNo Int, actionCode String)

AIAction [Tenant] — (actionCode String, params Json?)

AIActionRun [Tenant] — (statusCode String, startedAt, finishedAt?, result Json?)

AIAssistantProfile [Tenant] — (name String, personaConfig Json?)

PROFITABILITY & FORECAST

ProjectLedgerEntry [Tenant] — (projectId UUID, documentGroupId UUID?, sourceType String, sourceId UUID, kind String, occurredAt, amount Decimal, currency String?)

ForecastSnapshot [Tenant] — (projectId UUID, occurredAt, currency String?, budget Decimal?, cost Decimal?, revenue Decimal?)

ForecastLine [Tenant] — (dimension String, amount Decimal)

ScenarioPlan [Tenant] — (name String, currency String?)

ScenarioAssumption [Tenant] — (key String, value Json?)

ScenarioWhatIfRun [Tenant] — (runAt, parameters Json, result Json)

SCHEDULE INTELLIGENCE

ScheduleRisk [Tenant] — (projectId UUID, title String, severity String?, probability String?, impactDays Int?, impactCost Decimal?)

RiskFactor [Tenant] — (factorCode String, value String?)

MitigationAction [Tenant] — (actionCode String, dueAt?)

FINANCIAL LEDGER & TAX

GLAccount [Tenant] — (code String, name String, typeCode String)
JournalEntry [Tenant] — (entryNo String, postedAt, memo String?)

JournalLine [Tenant] — (glAccountId UUID, debit Decimal?, credit Decimal?, currency String?)

TaxRate [Global] — (jurisdictionCode String, taxCode String, rate Decimal)
TaxJurisdiction [Global] — (code String, name String)
CurrencyRate [Global] — (fromCurrency String, toCurrency String, rate Decimal, asOf date)

REPORTING WAREHOUSE

SnapshotCube [Tenant] — (cubeCode String, grain String?)

SnapshotCubePartition [Tenant] — (asOf timestamptz, payload Json)

ANALYTICS & REPORTING

MetricSnapshot [Tenant] — (metricKey String, value Decimal, asOf)
KPIAggregate [Tenant] — (kpiCode String, value Decimal, asOf)
ReportDefinition [Tenant] — (code String, config Json)
DashboardDefinition [Tenant] — (code String, layout Json)
ExportJob [Tenant] — (exportType String, statusCode String)

ExportArtifact [Tenant] — (fileId UUID)

INTEGRATIONS

IntegrationProvider [Global] — (code String, name String)

IntegrationConnector [Tenant] — (providerCode String, config Json)

IntegrationConnection [Tenant] — (connectorId UUID, statusCode String)

IntegrationSecret [Tenant] — (secretRef String?)
IntegrationMapping [Tenant] — (mappingCode String, mapping Json)
SyncJob [Tenant] — (jobType String, statusCode String)

SyncLog [Tenant] — (level String, message String, loggedAt)

MOBILE SYNC / OFFLINE‑FIRST

SyncState [Tenant] — (userId UUID, deviceId String, lastSyncAt?)

ChangeVector [Tenant] — (entityType String, entityId UUID, version Int)

ConflictLog [Tenant] — (entityType String, entityId UUID, fieldPath String, resolution Json?)

DOCUMENTS & FILES

FileObject [Tenant] — (filename String, mimeType String, size Int, storageRef String)
Attachment [Tenant] — (fileId UUID, ownerType String, ownerId UUID)

AttachmentLink [Tenant] — (linkedType String, linkedId UUID)

ESignatureEnvelope [Tenant] — (envelopeNo String?, statusCode String)

ESignatureRecipient [Tenant] — (email citext, roleCode String)

SignatureSession [Tenant] — (statusCode String, startedAt, finishedAt?)

SignatureIntent [Tenant] — (actorId UUID, intentCode String)

SignatureArtifact [Tenant] — (artifactType String, fileId UUID?)

NOTIFICATIONS & WEBHOOKS

Notification [Tenant] — (type String, channel String, payload Json, sentAt?)

NotificationPreference [Tenant] — (memberId UUID, channel String, enabled Boolean)

EmailTemplate [Tenant] — (code String, subject String, body Text)

WebhookEndpoint [Tenant] — (targetUrl String, secretHash String?)

WebhookEvent [Tenant] — (topic String, payload Json, deliveredAt?)

OutboxMessage [Tenant] — (topic String, payload Json, publishedAt?)
InAppAnnouncement [Tenant] — (title String, body Text, startsAt, endsAt?)

OBSERVABILITY & JOBS

SystemLog [Tenant] — (level String, message String, context Json?)
JobSchedule [Tenant] — (jobCode String, cron String)

JobRun [Tenant] — (startedAt, finishedAt?, statusCode String)
ErrorReport [Tenant] — (errorCode String, stack Text?, occurredAt)

PRIVACY & COMPLIANCE

DataSubject [Tenant] — (personId UUID?, subjectRef String?)

DataAccessRequest [Tenant] — (requestedAt, statusCode String)

DataErasureRequest [Tenant] — (requestedAt, statusCode String)

LegalHold [Tenant] — (holdCode String, active Boolean)
RetentionSchedule [Tenant] — (recordType String, daysToRetain Int)

DATA LINEAGE & GOVERNANCE

DataLineageEvent [Tenant] — (entityType String, entityId UUID, changeType String)

DataLineageEdge [Tenant] — (fromEventId UUID, toEventId UUID)

SETTINGS / CATALOGS

UnitOfMeasure [Global] — (code String, name String)
CostCode [Global] — (code String, name String)
CostCategory [Global] — (code String, name String)
WorkType [Global] — (code String, name String)
ProjectType [Global] — (code String, name String)
ServiceType [Global] — (code String, name String)
Region [Global] — (code String, name String)
Country [Global] — (code String, name String)
StateProvince [Global] — (code String, name String, countryCode String)
PaymentMethod [Global] — (code String, name String)
PaymentGateway [Global] — (code String, name String)
Label [Global] — (code String, name String)
FileTag [Global] — (code String, name String)