var _cachedDemoData = null;
function getDemoData() {
  if (!_cachedDemoData) {
    _cachedDemoData = {
      customers: [
      { id: 'CUST001', firstName: 'John', lastName: 'Smith', email: 'john@email.com', phone: '555-0101', address: '123 Main St', idNumber: 'ID001', income: 3500, occupation: 'Teacher', registeredDate: '2024-01-15', status: 'Active', notes: 'Excellent payer' },
      { id: 'CUST002', firstName: 'Maria', lastName: 'Garcia', email: 'maria@email.com', phone: '555-0102', address: '456 Oak Ave', idNumber: 'ID002', income: 4200, occupation: 'Nurse', registeredDate: '2024-02-20', status: 'Active', notes: 'Reliable customer' },
      { id: 'CUST003', firstName: 'James', lastName: 'Wilson', email: 'james@email.com', phone: '555-0103', address: '789 Pine Rd', idNumber: 'ID003', income: 2800, occupation: 'Driver', registeredDate: '2024-01-10', status: 'Active', notes: 'Sometimes late' },
      { id: 'CUST004', firstName: 'Sarah', lastName: 'Johnson', email: 'sarah@email.com', phone: '555-0104', address: '321 Elm St', idNumber: 'ID004', income: 5000, occupation: 'Manager', registeredDate: '2024-03-05', status: 'Active', notes: 'High income earner' },
      { id: 'CUST005', firstName: 'Michael', lastName: 'Brown', email: 'michael@email.com', phone: '555-0105', address: '654 Birch Ln', idNumber: 'ID005', income: 2200, occupation: 'Laborer', registeredDate: '2024-02-28', status: 'Active', notes: 'Risky - late payments' },
      { id: 'CUST006', firstName: 'Emily', lastName: 'Davis', email: 'emily@email.com', phone: '555-0106', address: '987 Cedar Dr', idNumber: 'ID006', income: 3800, occupation: 'Accountant', registeredDate: '2024-04-12', status: 'Active', notes: 'Consistent payer' },
      { id: 'CUST007', firstName: 'Robert', lastName: 'Miller', email: 'robert@email.com', phone: '555-0107', address: '147 Maple Ave', idNumber: 'ID007', income: 3100, occupation: 'Mechanic', registeredDate: '2024-03-18', status: 'Active', notes: '' },
      { id: 'CUST008', firstName: 'Lisa', lastName: 'Anderson', email: 'lisa@email.com', phone: '555-0108', address: '258 Walnut St', idNumber: 'ID008', income: 4500, occupation: 'Engineer', registeredDate: '2024-01-25', status: 'Active', notes: 'Excellent credit history' },
      { id: 'CUST009', firstName: 'David', lastName: 'Taylor', email: 'david@email.com', phone: '555-0109', address: '369 Spruce Ct', idNumber: 'ID009', income: 1800, occupation: 'Vendor', registeredDate: '2024-05-01', status: 'Active', notes: 'High risk - unstable income' },
      { id: 'CUST010', firstName: 'Jennifer', lastName: 'Thomas', email: 'jennifer@email.com', phone: '555-0110', address: '741 Ash Blvd', idNumber: 'ID010', income: 3600, occupation: 'Clerk', registeredDate: '2024-04-20', status: 'Active', notes: 'Average payer' }
    ],
    loans: [
      { id: 'LOAN001', customerId: 'CUST001', customerName: 'John Smith', principal: 5000, interestRate: 15, term: 12, termType: 'monthly', totalRepayment: 5750, weeklyPayment: 0, monthlyPayment: 479.17, status: 'Completed', applicationDate: '2024-02-01', approvalDate: '2024-02-05', disbursementDate: '2024-02-05', maturityDate: '2025-02-05', approvedBy: 'admin', purpose: 'Business expansion' },
      { id: 'LOAN002', customerId: 'CUST002', customerName: 'Maria Garcia', principal: 8000, interestRate: 12, term: 24, termType: 'monthly', totalRepayment: 9840, weeklyPayment: 0, monthlyPayment: 410, status: 'Active', applicationDate: '2024-03-10', approvalDate: '2024-03-15', disbursementDate: '2024-03-15', maturityDate: '2026-03-15', approvedBy: 'admin', purpose: 'Home renovation' },
      { id: 'LOAN003', customerId: 'CUST003', customerName: 'James Wilson', principal: 3000, interestRate: 18, term: 26, termType: 'weekly', totalRepayment: 3402, weeklyPayment: 130.85, monthlyPayment: 0, status: 'Active', applicationDate: '2024-04-01', approvalDate: '2024-04-05', disbursementDate: '2024-04-05', maturityDate: '2024-10-03', approvedBy: 'admin', purpose: 'Vehicle repair' },
      { id: 'LOAN004', customerId: 'CUST004', customerName: 'Sarah Johnson', principal: 15000, interestRate: 10, term: 36, termType: 'monthly', totalRepayment: 19500, weeklyPayment: 0, monthlyPayment: 541.67, status: 'Active', applicationDate: '2024-05-01', approvalDate: '2024-05-05', disbursementDate: '2024-05-05', maturityDate: '2027-05-05', approvedBy: 'admin', purpose: 'Education' },
      { id: 'LOAN005', customerId: 'CUST005', customerName: 'Michael Brown', principal: 2000, interestRate: 20, term: 12, termType: 'weekly', totalRepayment: 2400, weeklyPayment: 200, monthlyPayment: 0, status: 'Defaulted', applicationDate: '2024-01-15', approvalDate: '2024-01-20', disbursementDate: '2024-01-20', maturityDate: '2024-04-15', approvedBy: 'admin', purpose: 'Emergency' },
      { id: 'LOAN006', customerId: 'CUST006', customerName: 'Emily Davis', principal: 6000, interestRate: 14, term: 18, termType: 'monthly', totalRepayment: 7140, weeklyPayment: 0, monthlyPayment: 396.67, status: 'Active', applicationDate: '2024-06-01', approvalDate: '2024-06-05', disbursementDate: '2024-06-05', maturityDate: '2025-12-05', approvedBy: 'admin', purpose: 'Medical expenses' },
      { id: 'LOAN007', customerId: 'CUST007', customerName: 'Robert Miller', principal: 4000, interestRate: 16, term: 20, termType: 'weekly', totalRepayment: 4760, weeklyPayment: 238, monthlyPayment: 0, status: 'Active', applicationDate: '2024-07-01', approvalDate: '2024-07-05', disbursementDate: '2024-07-05', maturityDate: '2024-11-21', approvedBy: 'admin', purpose: 'Equipment purchase' },
      { id: 'LOAN008', customerId: 'CUST008', customerName: 'Lisa Anderson', principal: 10000, interestRate: 11, term: 24, termType: 'monthly', totalRepayment: 11320, weeklyPayment: 0, monthlyPayment: 471.67, status: 'Completed', applicationDate: '2024-01-10', approvalDate: '2024-01-15', disbursementDate: '2024-01-15', maturityDate: '2026-01-15', approvedBy: 'admin', purpose: 'Debt consolidation' },
      { id: 'LOAN009', customerId: 'CUST009', customerName: 'David Taylor', principal: 1500, interestRate: 22, term: 16, termType: 'weekly', totalRepayment: 1848, weeklyPayment: 115.5, monthlyPayment: 0, status: 'Defaulted', applicationDate: '2024-03-01', approvalDate: '2024-03-05', disbursementDate: '2024-03-05', maturityDate: '2024-06-21', approvedBy: 'admin', purpose: 'Stock purchase' },
      { id: 'LOAN010', customerId: 'CUST010', customerName: 'Jennifer Thomas', principal: 5500, interestRate: 15, term: 12, termType: 'monthly', totalRepayment: 6325, weeklyPayment: 0, monthlyPayment: 527.08, status: 'Active', applicationDate: '2024-08-01', approvalDate: '2024-08-05', disbursementDate: '2024-08-05', maturityDate: '2025-08-05', approvedBy: 'admin', purpose: 'Home improvement' },
      { id: 'LOAN011', customerId: 'CUST001', customerName: 'John Smith', principal: 7000, interestRate: 13, term: 18, termType: 'monthly', totalRepayment: 8281, weeklyPayment: 0, monthlyPayment: 460.06, status: 'Active', applicationDate: '2024-09-01', approvalDate: '2024-09-05', disbursementDate: '2024-09-05', maturityDate: '2026-03-05', approvedBy: 'admin', purpose: 'Business expansion' },
      { id: 'LOAN012', customerId: 'CUST002', customerName: 'Maria Garcia', principal: 3500, interestRate: 14, term: 12, termType: 'monthly', totalRepayment: 4025, weeklyPayment: 0, monthlyPayment: 335.42, status: 'Completed', applicationDate: '2024-02-15', approvalDate: '2024-02-20', disbursementDate: '2024-02-20', maturityDate: '2025-02-20', approvedBy: 'admin', purpose: 'Personal' },
      { id: 'LOAN013', customerId: 'CUST003', customerName: 'James Wilson', principal: 2500, interestRate: 17, term: 13, termType: 'weekly', totalRepayment: 2868.75, weeklyPayment: 220.67, monthlyPayment: 0, status: 'Pending', applicationDate: '2024-11-01' },
      { id: 'LOAN014', customerId: 'CUST006', customerName: 'Emily Davis', principal: 9000, interestRate: 12, term: 24, termType: 'monthly', totalRepayment: 10440, weeklyPayment: 0, monthlyPayment: 435, status: 'Pending', applicationDate: '2024-11-10' },
      { id: 'LOAN015', customerId: 'CUST008', customerName: 'Lisa Anderson', principal: 12000, interestRate: 10, term: 36, termType: 'monthly', totalRepayment: 14400, weeklyPayment: 0, monthlyPayment: 400, status: 'Active', applicationDate: '2024-10-01', approvalDate: '2024-10-05', disbursementDate: '2024-10-05', maturityDate: '2027-10-05', approvedBy: 'admin', purpose: 'Investment' }
    ],
    repayments: [
      { id: 'PAY001', loanId: 'LOAN001', customerId: 'CUST001', customerName: 'John Smith', amount: 479.17, paymentDate: '2024-03-05', paymentMethod: 'Bank Transfer', receivedBy: 'admin', isLate: false, daysLate: 0, receiptNumber: 'RCP-2024-00001' },
      { id: 'PAY002', loanId: 'LOAN001', customerId: 'CUST001', customerName: 'John Smith', amount: 479.17, paymentDate: '2024-04-05', paymentMethod: 'Bank Transfer', receivedBy: 'admin', isLate: false, daysLate: 0, receiptNumber: 'RCP-2024-00002' },
      { id: 'PAY003', loanId: 'LOAN001', customerId: 'CUST001', customerName: 'John Smith', amount: 479.17, paymentDate: '2024-05-05', paymentMethod: 'Cash', receivedBy: 'admin', isLate: false, daysLate: 0, receiptNumber: 'RCP-2024-00003' },
      { id: 'PAY004', loanId: 'LOAN001', customerId: 'CUST001', customerName: 'John Smith', amount: 479.17, paymentDate: '2024-06-05', paymentMethod: 'Bank Transfer', receivedBy: 'admin', isLate: false, daysLate: 0, receiptNumber: 'RCP-2024-00004' },
      { id: 'PAY005', loanId: 'LOAN001', customerId: 'CUST001', customerName: 'John Smith', amount: 479.17, paymentDate: '2024-07-05', paymentMethod: 'Bank Transfer', receivedBy: 'admin', isLate: false, daysLate: 0, receiptNumber: 'RCP-2024-00005' },
      { id: 'PAY006', loanId: 'LOAN001', customerId: 'CUST001', customerName: 'John Smith', amount: 479.17, paymentDate: '2024-08-05', paymentMethod: 'Cash', receivedBy: 'admin', isLate: false, daysLate: 0, receiptNumber: 'RCP-2024-00006' },
      { id: 'PAY007', loanId: 'LOAN001', customerId: 'CUST001', customerName: 'John Smith', amount: 479.17, paymentDate: '2024-09-05', paymentMethod: 'Bank Transfer', receivedBy: 'admin', isLate: false, daysLate: 0, receiptNumber: 'RCP-2024-00007' },
      { id: 'PAY008', loanId: 'LOAN001', customerId: 'CUST001', customerName: 'John Smith', amount: 479.17, paymentDate: '2024-10-05', paymentMethod: 'Bank Transfer', receivedBy: 'admin', isLate: false, daysLate: 0, receiptNumber: 'RCP-2024-00008' },
      { id: 'PAY009', loanId: 'LOAN001', customerId: 'CUST001', customerName: 'John Smith', amount: 479.17, paymentDate: '2024-11-05', paymentMethod: 'Cash', receivedBy: 'admin', isLate: false, daysLate: 0, receiptNumber: 'RCP-2024-00009' },
      { id: 'PAY010', loanId: 'LOAN001', customerId: 'CUST001', customerName: 'John Smith', amount: 479.17, paymentDate: '2024-12-05', paymentMethod: 'Bank Transfer', receivedBy: 'admin', isLate: false, daysLate: 0, receiptNumber: 'RCP-2024-00010' },
      { id: 'PAY011', loanId: 'LOAN001', customerId: 'CUST001', customerName: 'John Smith', amount: 479.17, paymentDate: '2025-01-05', paymentMethod: 'Bank Transfer', receivedBy: 'admin', isLate: false, daysLate: 0, receiptNumber: 'RCP-2024-00011' },
      { id: 'PAY012', loanId: 'LOAN001', customerId: 'CUST001', customerName: 'John Smith', amount: 479.17, paymentDate: '2025-02-05', paymentMethod: 'Bank Transfer', receivedBy: 'admin', isLate: false, daysLate: 0, receiptNumber: 'RCP-2024-00012' },
      { id: 'PAY013', loanId: 'LOAN002', customerId: 'CUST002', customerName: 'Maria Garcia', amount: 410, paymentDate: '2024-04-15', paymentMethod: 'Bank Transfer', receivedBy: 'admin', isLate: false, daysLate: 0, receiptNumber: 'RCP-2024-00013' },
      { id: 'PAY014', loanId: 'LOAN002', customerId: 'CUST002', customerName: 'Maria Garcia', amount: 410, paymentDate: '2024-05-15', paymentMethod: 'Bank Transfer', receivedBy: 'admin', isLate: false, daysLate: 0, receiptNumber: 'RCP-2024-00014' },
      { id: 'PAY015', loanId: 'LOAN002', customerId: 'CUST002', customerName: 'Maria Garcia', amount: 410, paymentDate: '2024-06-15', paymentMethod: 'Cash', receivedBy: 'admin', isLate: false, daysLate: 0, receiptNumber: 'RCP-2024-00015' },
      { id: 'PAY016', loanId: 'LOAN002', customerId: 'CUST002', customerName: 'Maria Garcia', amount: 410, paymentDate: '2024-07-15', paymentMethod: 'Bank Transfer', receivedBy: 'admin', isLate: false, daysLate: 0, receiptNumber: 'RCP-2024-00016' },
      { id: 'PAY017', loanId: 'LOAN002', customerId: 'CUST002', customerName: 'Maria Garcia', amount: 410, paymentDate: '2024-08-15', paymentMethod: 'Bank Transfer', receivedBy: 'admin', isLate: false, daysLate: 0, receiptNumber: 'RCP-2024-00017' },
      { id: 'PAY018', loanId: 'LOAN002', customerId: 'CUST002', customerName: 'Maria Garcia', amount: 410, paymentDate: '2024-09-15', paymentMethod: 'Bank Transfer', receivedBy: 'admin', isLate: false, daysLate: 0, receiptNumber: 'RCP-2024-00018' },
      { id: 'PAY019', loanId: 'LOAN002', customerId: 'CUST002', customerName: 'Maria Garcia', amount: 410, paymentDate: '2024-10-18', paymentMethod: 'Cash', receivedBy: 'admin', isLate: true, daysLate: 3, receiptNumber: 'RCP-2024-00019' },
      { id: 'PAY020', loanId: 'LOAN002', customerId: 'CUST002', customerName: 'Maria Garcia', amount: 410, paymentDate: '2024-11-15', paymentMethod: 'Bank Transfer', receivedBy: 'admin', isLate: false, daysLate: 0, receiptNumber: 'RCP-2024-00020' },
      { id: 'PAY021', loanId: 'LOAN003', customerId: 'CUST003', customerName: 'James Wilson', amount: 130.85, paymentDate: '2024-04-12', paymentMethod: 'Cash', receivedBy: 'admin', isLate: false, daysLate: 0, receiptNumber: 'RCP-2024-00021' },
      { id: 'PAY022', loanId: 'LOAN003', customerId: 'CUST003', customerName: 'James Wilson', amount: 130.85, paymentDate: '2024-04-22', paymentMethod: 'Cash', receivedBy: 'admin', isLate: true, daysLate: 3, receiptNumber: 'RCP-2024-00022' },
      { id: 'PAY023', loanId: 'LOAN003', customerId: 'CUST003', customerName: 'James Wilson', amount: 130.85, paymentDate: '2024-05-03', paymentMethod: 'Cash', receivedBy: 'admin', isLate: true, daysLate: 4, receiptNumber: 'RCP-2024-00023' },
      { id: 'PAY024', loanId: 'LOAN003', customerId: 'CUST003', customerName: 'James Wilson', amount: 130.85, paymentDate: '2024-05-10', paymentMethod: 'Cash', receivedBy: 'admin', isLate: false, daysLate: 0, receiptNumber: 'RCP-2024-00024' },
      { id: 'PAY025', loanId: 'LOAN003', customerId: 'CUST003', customerName: 'James Wilson', amount: 130.85, paymentDate: '2024-05-20', paymentMethod: 'Cash', receivedBy: 'admin', isLate: true, daysLate: 3, receiptNumber: 'RCP-2024-00025' },
      { id: 'PAY026', loanId: 'LOAN003', customerId: 'CUST003', customerName: 'James Wilson', amount: 130.85, paymentDate: '2024-06-01', paymentMethod: 'Cash', receivedBy: 'admin', isLate: true, daysLate: 5, receiptNumber: 'RCP-2024-00026' },
      { id: 'PAY027', loanId: 'LOAN003', customerId: 'CUST003', customerName: 'James Wilson', amount: 130.85, paymentDate: '2024-06-07', paymentMethod: 'Cash', receivedBy: 'admin', isLate: false, daysLate: 0, receiptNumber: 'RCP-2024-00027' },
      { id: 'PAY028', loanId: 'LOAN003', customerId: 'CUST003', customerName: 'James Wilson', amount: 130.85, paymentDate: '2024-06-17', paymentMethod: 'Cash', receivedBy: 'admin', isLate: true, daysLate: 3, receiptNumber: 'RCP-2024-00028' },
      { id: 'PAY029', loanId: 'LOAN004', customerId: 'CUST004', customerName: 'Sarah Johnson', amount: 541.67, paymentDate: '2024-06-05', paymentMethod: 'Bank Transfer', receivedBy: 'admin', isLate: false, daysLate: 0, receiptNumber: 'RCP-2024-00029' },
      { id: 'PAY030', loanId: 'LOAN004', customerId: 'CUST004', customerName: 'Sarah Johnson', amount: 541.67, paymentDate: '2024-07-05', paymentMethod: 'Bank Transfer', receivedBy: 'admin', isLate: false, daysLate: 0, receiptNumber: 'RCP-2024-00030' },
      { id: 'PAY031', loanId: 'LOAN004', customerId: 'CUST004', customerName: 'Sarah Johnson', amount: 541.67, paymentDate: '2024-08-05', paymentMethod: 'Bank Transfer', receivedBy: 'admin', isLate: false, daysLate: 0, receiptNumber: 'RCP-2024-00031' },
      { id: 'PAY032', loanId: 'LOAN004', customerId: 'CUST004', customerName: 'Sarah Johnson', amount: 541.67, paymentDate: '2024-09-05', paymentMethod: 'Bank Transfer', receivedBy: 'admin', isLate: false, daysLate: 0, receiptNumber: 'RCP-2024-00032' },
      { id: 'PAY033', loanId: 'LOAN004', customerId: 'CUST004', customerName: 'Sarah Johnson', amount: 541.67, paymentDate: '2024-10-05', paymentMethod: 'Bank Transfer', receivedBy: 'admin', isLate: false, daysLate: 0, receiptNumber: 'RCP-2024-00033' },
      { id: 'PAY034', loanId: 'LOAN005', customerId: 'CUST005', customerName: 'Michael Brown', amount: 200, paymentDate: '2024-01-27', paymentMethod: 'Cash', receivedBy: 'admin', isLate: false, daysLate: 0, receiptNumber: 'RCP-2024-00034' },
      { id: 'PAY035', loanId: 'LOAN005', customerId: 'CUST005', customerName: 'Michael Brown', amount: 200, paymentDate: '2024-02-10', paymentMethod: 'Cash', receivedBy: 'admin', isLate: true, daysLate: 7, receiptNumber: 'RCP-2024-00035' },
      { id: 'PAY036', loanId: 'LOAN005', customerId: 'CUST005', customerName: 'Michael Brown', amount: 200, paymentDate: '2024-02-24', paymentMethod: 'Cash', receivedBy: 'admin', isLate: true, daysLate: 14, receiptNumber: 'RCP-2024-00036' },
      { id: 'PAY037', loanId: 'LOAN006', customerId: 'CUST006', customerName: 'Emily Davis', amount: 396.67, paymentDate: '2024-07-05', paymentMethod: 'Bank Transfer', receivedBy: 'admin', isLate: false, daysLate: 0, receiptNumber: 'RCP-2024-00037' },
      { id: 'PAY038', loanId: 'LOAN006', customerId: 'CUST006', customerName: 'Emily Davis', amount: 396.67, paymentDate: '2024-08-05', paymentMethod: 'Bank Transfer', receivedBy: 'admin', isLate: false, daysLate: 0, receiptNumber: 'RCP-2024-00038' },
      { id: 'PAY039', loanId: 'LOAN006', customerId: 'CUST006', customerName: 'Emily Davis', amount: 396.67, paymentDate: '2024-09-05', paymentMethod: 'Bank Transfer', receivedBy: 'admin', isLate: false, daysLate: 0, receiptNumber: 'RCP-2024-00039' },
      { id: 'PAY040', loanId: 'LOAN006', customerId: 'CUST006', customerName: 'Emily Davis', amount: 396.67, paymentDate: '2024-10-05', paymentMethod: 'Bank Transfer', receivedBy: 'admin', isLate: false, daysLate: 0, receiptNumber: 'RCP-2024-00040' },
      { id: 'PAY041', loanId: 'LOAN007', customerId: 'CUST007', customerName: 'Robert Miller', amount: 238, paymentDate: '2024-07-12', paymentMethod: 'Cash', receivedBy: 'admin', isLate: false, daysLate: 0, receiptNumber: 'RCP-2024-00041' },
      { id: 'PAY042', loanId: 'LOAN007', customerId: 'CUST007', customerName: 'Robert Miller', amount: 238, paymentDate: '2024-07-19', paymentMethod: 'Cash', receivedBy: 'admin', isLate: false, daysLate: 0, receiptNumber: 'RCP-2024-00042' },
      { id: 'PAY043', loanId: 'LOAN007', customerId: 'CUST007', customerName: 'Robert Miller', amount: 238, paymentDate: '2024-07-29', paymentMethod: 'Cash', receivedBy: 'admin', isLate: true, daysLate: 3, receiptNumber: 'RCP-2024-00043' },
      { id: 'PAY044', loanId: 'LOAN007', customerId: 'CUST007', customerName: 'Robert Miller', amount: 238, paymentDate: '2024-08-05', paymentMethod: 'Cash', receivedBy: 'admin', isLate: false, daysLate: 0, receiptNumber: 'RCP-2024-00044' },
      { id: 'PAY045', loanId: 'LOAN008', customerId: 'CUST008', customerName: 'Lisa Anderson', amount: 471.67, paymentDate: '2024-02-15', paymentMethod: 'Bank Transfer', receivedBy: 'admin', isLate: false, daysLate: 0, receiptNumber: 'RCP-2024-00045' },
      { id: 'PAY046', loanId: 'LOAN008', customerId: 'CUST008', customerName: 'Lisa Anderson', amount: 471.67, paymentDate: '2024-03-15', paymentMethod: 'Bank Transfer', receivedBy: 'admin', isLate: false, daysLate: 0, receiptNumber: 'RCP-2024-00046' },
      { id: 'PAY047', loanId: 'LOAN008', customerId: 'CUST008', customerName: 'Lisa Anderson', amount: 471.67, paymentDate: '2024-04-15', paymentMethod: 'Bank Transfer', receivedBy: 'admin', isLate: false, daysLate: 0, receiptNumber: 'RCP-2024-00047' },
      { id: 'PAY048', loanId: 'LOAN008', customerId: 'CUST008', customerName: 'Lisa Anderson', amount: 471.67, paymentDate: '2024-05-15', paymentMethod: 'Bank Transfer', receivedBy: 'admin', isLate: false, daysLate: 0, receiptNumber: 'RCP-2024-00048' },
      { id: 'PAY049', loanId: 'LOAN008', customerId: 'CUST008', customerName: 'Lisa Anderson', amount: 471.67, paymentDate: '2024-06-15', paymentMethod: 'Bank Transfer', receivedBy: 'admin', isLate: false, daysLate: 0, receiptNumber: 'RCP-2024-00049' },
      { id: 'PAY050', loanId: 'LOAN008', customerId: 'CUST008', customerName: 'Lisa Anderson', amount: 471.67, paymentDate: '2024-07-15', paymentMethod: 'Bank Transfer', receivedBy: 'admin', isLate: false, daysLate: 0, receiptNumber: 'RCP-2024-00050' },
      { id: 'PAY051', loanId: 'LOAN010', customerId: 'CUST010', customerName: 'Jennifer Thomas', amount: 527.08, paymentDate: '2024-09-05', paymentMethod: 'Bank Transfer', receivedBy: 'admin', isLate: false, daysLate: 0, receiptNumber: 'RCP-2024-00051' },
      { id: 'PAY052', loanId: 'LOAN010', customerId: 'CUST010', customerName: 'Jennifer Thomas', amount: 527.08, paymentDate: '2024-10-05', paymentMethod: 'Bank Transfer', receivedBy: 'admin', isLate: false, daysLate: 0, receiptNumber: 'RCP-2024-00052' },
      { id: 'PAY053', loanId: 'LOAN010', customerId: 'CUST010', customerName: 'Jennifer Thomas', amount: 527.08, paymentDate: '2024-11-08', paymentMethod: 'Cash', receivedBy: 'admin', isLate: true, daysLate: 3, receiptNumber: 'RCP-2024-00053' },
      { id: 'PAY054', loanId: 'LOAN011', customerId: 'CUST001', customerName: 'John Smith', amount: 460.06, paymentDate: '2024-10-05', paymentMethod: 'Bank Transfer', receivedBy: 'admin', isLate: false, daysLate: 0, receiptNumber: 'RCP-2024-00054' },
      { id: 'PAY055', loanId: 'LOAN011', customerId: 'CUST001', customerName: 'John Smith', amount: 460.06, paymentDate: '2024-11-05', paymentMethod: 'Bank Transfer', receivedBy: 'admin', isLate: false, daysLate: 0, receiptNumber: 'RCP-2024-00055' },
      { id: 'PAY056', loanId: 'LOAN015', customerId: 'CUST008', customerName: 'Lisa Anderson', amount: 400, paymentDate: '2024-11-05', paymentMethod: 'Bank Transfer', receivedBy: 'admin', isLate: false, daysLate: 0, receiptNumber: 'RCP-2024-00056' }
    ],
    analytics: [
      { customerId: 'CUST001', customerName: 'John Smith', totalLoans: 2, activeLoans: 1, completedLoans: 1, defaultedLoans: 0, totalBorrowed: 12000, totalRepaid: 10351.92, outstandingBalance: 1648.08, repaymentScore: 100, reliabilityIndex: 1.0, avgDelayDays: 0, riskCategory: 'Low', recommendation: 'Approve', confidence: 98 },
      { customerId: 'CUST002', customerName: 'Maria Garcia', totalLoans: 2, activeLoans: 1, completedLoans: 1, defaultedLoans: 0, totalBorrowed: 11500, totalRepaid: 6565.42, outstandingBalance: 4934.58, repaymentScore: 88, reliabilityIndex: 0.88, avgDelayDays: 3, riskCategory: 'Low', recommendation: 'Approve', confidence: 92 },
      { customerId: 'CUST003', customerName: 'James Wilson', totalLoans: 2, activeLoans: 1, completedLoans: 0, defaultedLoans: 0, totalBorrowed: 5500, totalRepaid: 1046.8, outstandingBalance: 4453.2, repaymentScore: 50, reliabilityIndex: 0.5, avgDelayDays: 4, riskCategory: 'High', recommendation: 'Review', confidence: 55 },
      { customerId: 'CUST004', customerName: 'Sarah Johnson', totalLoans: 1, activeLoans: 1, completedLoans: 0, defaultedLoans: 0, totalBorrowed: 15000, totalRepaid: 2708.35, outstandingBalance: 12291.65, repaymentScore: 100, reliabilityIndex: 1.0, avgDelayDays: 0, riskCategory: 'Low', recommendation: 'Approve', confidence: 95 },
      { customerId: 'CUST005', customerName: 'Michael Brown', totalLoans: 1, activeLoans: 0, completedLoans: 0, defaultedLoans: 1, totalBorrowed: 2000, totalRepaid: 600, outstandingBalance: 1400, repaymentScore: 0, reliabilityIndex: 0, avgDelayDays: 10, riskCategory: 'Critical', recommendation: 'Reject', confidence: 95 },
      { customerId: 'CUST006', customerName: 'Emily Davis', totalLoans: 1, activeLoans: 1, completedLoans: 0, defaultedLoans: 0, totalBorrowed: 6000, totalRepaid: 1586.68, outstandingBalance: 4413.32, repaymentScore: 100, reliabilityIndex: 1.0, avgDelayDays: 0, riskCategory: 'Low', recommendation: 'Approve', confidence: 96 },
      { customerId: 'CUST007', customerName: 'Robert Miller', totalLoans: 1, activeLoans: 1, completedLoans: 0, defaultedLoans: 0, totalBorrowed: 4000, totalRepaid: 952, outstandingBalance: 3048, repaymentScore: 75, reliabilityIndex: 0.75, avgDelayDays: 3, riskCategory: 'Medium', recommendation: 'Review', confidence: 70 },
      { customerId: 'CUST008', customerName: 'Lisa Anderson', totalLoans: 2, activeLoans: 1, completedLoans: 1, defaultedLoans: 0, totalBorrowed: 22000, totalRepaid: 6830.02, outstandingBalance: 15169.98, repaymentScore: 100, reliabilityIndex: 1.0, avgDelayDays: 0, riskCategory: 'Low', recommendation: 'Approve', confidence: 98 },
      { customerId: 'CUST009', customerName: 'David Taylor', totalLoans: 1, activeLoans: 0, completedLoans: 0, defaultedLoans: 1, totalBorrowed: 1500, totalRepaid: 0, outstandingBalance: 1500, repaymentScore: 0, reliabilityIndex: 0, avgDelayDays: 0, riskCategory: 'Critical', recommendation: 'Reject', confidence: 98 },
      { customerId: 'CUST010', customerName: 'Jennifer Thomas', totalLoans: 1, activeLoans: 1, completedLoans: 0, defaultedLoans: 0, totalBorrowed: 5500, totalRepaid: 1581.24, outstandingBalance: 3918.76, repaymentScore: 67, reliabilityIndex: 0.67, avgDelayDays: 3, riskCategory: 'Medium', recommendation: 'Review', confidence: 65 }
    ],
    savings: [
      { id: 'SAV001', customerId: 'CUST001', customerName: 'John Smith', accountType: 'Goal Based', targetAmount: 50000, currentBalance: 18600, monthlyContribution: 3500, startDate: '2026-01-10', maturityDate: '2026-12-10', status: 'Active', notes: 'Business equipment reserve' },
      { id: 'SAV002', customerId: 'CUST004', customerName: 'Sarah Johnson', accountType: 'Emergency', targetAmount: 30000, currentBalance: 22500, monthlyContribution: 2500, startDate: '2025-11-05', maturityDate: '2026-11-05', status: 'Active', notes: 'Emergency savings plan' },
      { id: 'SAV003', customerId: 'CUST008', customerName: 'Lisa Anderson', accountType: 'Fixed', targetAmount: 80000, currentBalance: 80000, monthlyContribution: 0, startDate: '2025-05-01', maturityDate: '2026-05-01', status: 'Matured', notes: 'Fixed saving matured' }
    ],
    settings: [
      { key: 'default_interest_rate', value: '15', description: 'Default annual interest rate (%)' },
      { key: 'max_loan_amount', value: '50000', description: 'Maximum loan amount' },
      { key: 'min_loan_amount', value: '500', description: 'Minimum loan amount' },
      { key: 'grace_period_days', value: '3', description: 'Grace period before marking late (days)' },
      { key: 'late_penalty_percent', value: '2', description: 'Late payment penalty (%)' },
      { key: 'early_repayment_penalty', value: '1', description: 'Early repayment penalty (%)' },
      { key: 'max_active_loans', value: '3', description: 'Maximum active loans per customer' },
      { key: 'currency', value: 'USD', description: 'Default currency' },
      { key: 'app_script_url', value: '', description: 'Google Apps Script Web App URL' }
    ],
    overdueLoans: [
      { loanId: 'LOAN005', customerId: 'CUST005', customerName: 'Michael Brown', daysOverdue: 215, expectedAmount: 200, paidAmount: 600 },
      { loanId: 'LOAN009', customerId: 'CUST009', customerName: 'David Taylor', daysOverdue: 148, expectedAmount: 115.5, paidAmount: 0 },
      { loanId: 'LOAN003', customerId: 'CUST003', customerName: 'James Wilson', daysOverdue: 45, expectedAmount: 130.85, paidAmount: 1046.8 }
    ],
    dashboard: {
      overview: { totalActiveLoans: 7, totalDisbursed: 89000, totalInterestEarned: 13793.75, totalRepaid: 34222.43, repaymentRate: 38, defaultRate: 13, activeCustomers: 10, avgLoanSize: 5933, pendingLoans: 2, completedLoans: 3, defaultedLoans: 2 },
      analytics: { par30: 12.5, par60: 8.3, par90: 5.2, writeOffRatio: 13.33, loanLossProvision: 4450, customerRetentionRate: 30 },
      overdueSummary: { '7': 3, '14': 2, '30': 5, '60': 2, '90': 2 },
      collectionEfficiency: {
        weekly: { '2024-W15': 130.85, '2024-W16': 130.85, '2024-W18': 130.85, '2024-W19': 130.85, '2024-W21': 130.85, '2024-W22': 130.85, '2024-W23': 130.85, '2024-W24': 130.85 },
        monthly: { '2024-03': 479.17, '2024-04': 949.17, '2024-05': 1010.02, '2024-06': 1072.52, '2024-07': 1761.34, '2024-08': 1118.34, '2024-09': 1537.92, '2024-10': 1488.73, '2024-11': 1387.14 }
      },
      topPerformers: [
        { id: 'CUST001', name: 'John Smith', completedLoans: 1, totalRepaid: 10351.92, score: 95 },
        { id: 'CUST008', name: 'Lisa Anderson', completedLoans: 1, totalRepaid: 6830.02, score: 90 },
        { id: 'CUST002', name: 'Maria Garcia', completedLoans: 1, totalRepaid: 6565.42, score: 85 },
        { id: 'CUST004', name: 'Sarah Johnson', completedLoans: 0, totalRepaid: 2708.35, score: 70 },
        { id: 'CUST006', name: 'Emily Davis', completedLoans: 0, totalRepaid: 1586.68, score: 65 }
      ],
      topRisks: [
        { id: 'CUST005', name: 'Michael Brown', defaultedLoans: 1, activeLoans: 0, riskScore: 40 },
        { id: 'CUST009', name: 'David Taylor', defaultedLoans: 1, activeLoans: 0, riskScore: 40 },
        { id: 'CUST003', name: 'James Wilson', defaultedLoans: 0, activeLoans: 1, riskScore: 10 }
      ],
      alerts: [
        { type: 'overdue', severity: 'danger', message: 'Payment overdue by 215 days for LOAN005', loanId: 'LOAN005', customerId: 'CUST005', daysOverdue: 215, amount: 200 },
        { type: 'overdue', severity: 'danger', message: 'Payment overdue by 148 days for LOAN009', loanId: 'LOAN009', customerId: 'CUST009', daysOverdue: 148, amount: 115.5 },
        { type: 'overdue', severity: 'warning', message: 'Payment overdue by 45 days for LOAN003', loanId: 'LOAN003', customerId: 'CUST003', daysOverdue: 45, amount: 130.85 }
      ]
    }
  };
  }

  // Dynamically compute/update dashboard overview stats from the active cached collections
  var loans = _cachedDemoData.loans;
  var customers = _cachedDemoData.customers;
  
  var activeLoans = loans.filter(function(l) { return l.status === 'Active'; });
  var pendingLoans = loans.filter(function(l) { return l.status === 'Pending'; });
  var completedLoans = loans.filter(function(l) { return l.status === 'Completed'; });
  var defaultedLoans = loans.filter(function(l) { return l.status === 'Defaulted'; });
  
  _cachedDemoData.dashboard.overview.totalActiveLoans = activeLoans.length;
  _cachedDemoData.dashboard.overview.pendingLoans = pendingLoans.length;
  _cachedDemoData.dashboard.overview.completedLoans = completedLoans.length;
  _cachedDemoData.dashboard.overview.defaultedLoans = defaultedLoans.length;
  _cachedDemoData.dashboard.overview.activeCustomers = customers.filter(function(c) { return c.status === 'Active'; }).length;
  
  // Calculate average loan size and total disbursed
  var totalDisbursed = 0;
  loans.forEach(function(l) {
    if (l.status !== 'Pending' && l.status !== 'Rejected') {
      totalDisbursed += parseFloat(l.principal) || 0;
    }
  });
  _cachedDemoData.dashboard.overview.totalDisbursed = totalDisbursed;
  _cachedDemoData.dashboard.overview.avgLoanSize = loans.length > 0 ? Math.round(totalDisbursed / loans.length) : 0;

  return _cachedDemoData;
}

function demoApiCall(action, params) {
  var d = getDemoData();
  switch(action) {
    case 'get_dashboard_data': return { success: true, data: d.dashboard };
    case 'get_customers': return { success: true, data: d.customers, count: d.customers.length };
    case 'get_loans': return { success: true, data: d.loans, count: d.loans.length };
    case 'get_repayments': return { success: true, data: d.repayments, count: d.repayments.length };
    case 'get_schedules': return { success: true, data: [], count: 0 };
    case 'get_analytics': return { success: true, data: d.analytics, count: d.analytics.length };
    case 'get_performance': 
      var computedPerformance = computeDemoCustomerPerformance(d);
      return { success: true, data: computedPerformance, count: computedPerformance.length };
    case 'get_savings': return { success: true, data: d.savings, count: d.savings.length };
    case 'get_settings': return { success: true, data: d.settings, count: d.settings.length };
    case 'get_customer_performance': return getDemoCustomerPerformance(params.customerId);
    case 'get_alerts': return { success: true, alerts: d.dashboard.alerts };
    case 'get_overdue_loans': return { success: true, data: d.overdueLoans, count: d.overdueLoans.length };
    case 'get_schedules_by_loan': return { success: true, data: generateDemoSchedules(params.loanId), count: 12 };
    
    case 'create_customer': 
      var newCustomer = Object.assign({
        status: 'Active',
        registeredDate: new Date().toISOString().split('T')[0]
      }, params.data, { id: 'CUST' + String(Date.now()).substring(7) });
      d.customers.push(newCustomer);
      return { success: true, data: newCustomer };

    case 'create_loan': 
      var newLoan = Object.assign({
        status: 'Pending',
        applicationDate: new Date().toISOString().split('T')[0]
      }, params.data, { id: 'LOAN' + String(Date.now()).substring(7) });
      
      // Calculate installments
      var p = parseFloat(newLoan.principal) || 0;
      var ir = parseFloat(newLoan.interestRate) || 15;
      var t = parseInt(newLoan.term) || 12;
      var tt = newLoan.termType || 'monthly';
      var total = p + p * (ir / 100) * (tt === 'weekly' ? t / 52 : t / 12);
      var periodic = total / t;
      newLoan.totalRepayment = Math.round(total * 100) / 100;
      if (tt === 'weekly') {
        newLoan.weeklyPayment = Math.round(periodic * 100) / 100;
        newLoan.monthlyPayment = 0;
      } else {
        newLoan.weeklyPayment = 0;
        newLoan.monthlyPayment = Math.round(periodic * 100) / 100;
      }
      
      var cust = d.customers.find(function(c) { return c.id === newLoan.customerId; });
      if (cust) {
        newLoan.customerName = cust.firstName + ' ' + cust.lastName;
      }
      d.loans.push(newLoan);
      return { success: true, data: newLoan };

    case 'create_repayment': 
      var newRepayment = Object.assign({
        paymentDate: new Date().toISOString().split('T')[0],
        receiptNumber: 'RCP-2024-' + String(Math.floor(Math.random()*99999)).padStart(5,'0'),
        receivedBy: 'admin',
        isLate: false,
        daysLate: 0
      }, params.data, { id: 'PAY' + String(Date.now()).substring(7) });
      
      var l = d.loans.find(function(loan) { return loan.id === newRepayment.loanId; });
      if (l) {
        newRepayment.customerName = l.customerName;
        newRepayment.customerId = l.customerId;
      }
      d.repayments.push(newRepayment);
      return { success: true, data: newRepayment };

    case 'create_saving':
      var newSaving = Object.assign({}, params.data, { id: 'SAV' + String(Date.now()).substring(7) });
      d.savings.push(newSaving);
      return { success: true, data: newSaving };

    case 'update_saving':
      var savingRecord = d.savings.find(function(r) { return r.id === params.id; });
      if (savingRecord) {
        Object.assign(savingRecord, params.data);
        return { success: true, data: savingRecord };
      }
      return { success: false, error: 'Savings record not found' };

    case 'delete_saving':
      d.savings = d.savings.filter(function(r) { return r.id !== params.id; });
      return { success: true, message: 'Savings record deleted' };

    case 'approve_loan': 
      var loan = d.loans.find(function(l) { return l.id === params.id; });
      if (loan) {
        loan.status = 'Active';
        loan.approvedBy = params.approvedBy || 'admin';
        loan.approvalDate = new Date().toISOString();
        loan.disbursementDate = new Date().toISOString();
        
        var term = parseInt(loan.term);
        var maturityDate = new Date();
        if (loan.termType === 'weekly') {
          maturityDate.setDate(maturityDate.getDate() + term * 7);
        } else {
          maturityDate.setMonth(maturityDate.getMonth() + term);
        }
        loan.maturityDate = maturityDate.toISOString().split('T')[0];
        return { success: true, message: 'Loan approved successfully' };
      }
      return { success: false, error: 'Loan not found' };

    case 'reject_loan':
      var loan = d.loans.find(function(l) { return l.id === params.id; });
      if (loan) {
        loan.status = 'Rejected';
        loan.approvedBy = params.rejectedBy || 'admin';
        loan.approvalDate = new Date().toISOString();
        loan.notes = params.reason || 'Rejected';
        return { success: true, message: 'Loan rejected successfully' };
      }
      return { success: false, error: 'Loan not found' };

    case 'update_setting': return { success: true, key: params.key, value: params.value };
    case 'generate_schedule': return generateDemoSchedule(params);
    case 'calculate_analytics': return { success: true, message: 'Analytics refreshed' };
    default: return { success: true, data: [] };
  }
}

function computeDemoCustomerPerformance(d) {
  return d.customers.map(function(customer) {
    var customerName = customer.firstName + ' ' + customer.lastName;
    var loans = d.loans.filter(function(loan) {
      return loan.customerId === customer.id && loan.status !== 'Pending' && loan.status !== 'Rejected';
    });
    var repayments = d.repayments.filter(function(payment) {
      return payment.customerId === customer.id;
    });
    var savings = d.savings.filter(function(saving) {
      return saving.customerId === customer.id && saving.status !== 'Closed';
    });

    var totalBorrowed = loans.reduce(function(sum, loan) {
      return sum + (parseFloat(loan.principal) || 0);
    }, 0);
    var totalDue = loans.reduce(function(sum, loan) {
      return sum + (parseFloat(loan.totalRepayment) || parseFloat(loan.principal) || 0);
    }, 0);
    var totalRepaid = repayments.reduce(function(sum, payment) {
      return sum + (parseFloat(payment.amount) || 0);
    }, 0);
    var savingsBalance = savings.reduce(function(sum, saving) {
      return sum + (parseFloat(saving.currentBalance) || 0);
    }, 0);
    var savingsTarget = savings.reduce(function(sum, saving) {
      return sum + (parseFloat(saving.targetAmount) || 0);
    }, 0);

    var repaymentRate = totalDue > 0 ? Math.min(100, Math.round((totalRepaid / totalDue) * 100)) : 0;
    var onTimeRate = repayments.length > 0
      ? Math.round((repayments.filter(function(payment) { return !payment.isLate; }).length / repayments.length) * 100)
      : 0;
    var savingsProgress = savingsTarget > 0 ? Math.min(100, Math.round((savingsBalance / savingsTarget) * 100)) : 0;
    var outstandingBalance = Math.max(totalDue - totalRepaid, 0);
    var savingsCoverage = outstandingBalance > 0 ? Math.min(100, Math.round((savingsBalance / outstandingBalance) * 100)) : (savingsBalance > 0 ? 100 : 0);
    var score = Math.round((repaymentRate * 0.45) + (onTimeRate * 0.25) + (savingsProgress * 0.2) + (savingsCoverage * 0.1));
    var status = score >= 80 ? 'Excellent' : (score >= 65 ? 'Good' : (score >= 45 ? 'Watch' : 'Risk'));

    return {
      customerId: customer.id,
      customerName: customerName,
      savingsBalance: savingsBalance,
      savingsTarget: savingsTarget,
      savingsProgress: savingsProgress,
      totalLoans: loans.length,
      totalBorrowed: Math.round(totalBorrowed * 100) / 100,
      totalRepaid: Math.round(totalRepaid * 100) / 100,
      outstandingBalance: Math.round(outstandingBalance * 100) / 100,
      repaymentRate: repaymentRate,
      onTimeRate: onTimeRate,
      performanceScore: score,
      status: status
    };
  }).sort(function(a, b) {
    return b.performanceScore - a.performanceScore;
  });
}

function getDemoCustomerPerformance(customerId) {
  var demo = getDemoData();
  var customer = demo.customers.find(function(c) { return c.id === customerId; });
  var analytics = demo.analytics.find(function(a) { return a.customerId === customerId; });
  var repayments = demo.repayments.filter(function(r) { return r.customerId === customerId; });
  if (!customer || !analytics) return { success: false, error: 'Customer not found' };
  var timeline = [];
  for (var i = 0; i < 12; i++) {
    var dueDate = new Date(2024, i, 5);
    var repayment = repayments.find(function(r) { return new Date(r.paymentDate).getMonth() === i; });
    timeline.push({ dueDate: dueDate.toISOString(), expectedAmount: 400, paidAmount: repayment ? repayment.amount : 0, status: repayment ? 'Paid' : (dueDate < new Date() ? 'Overdue' : 'Pending'), paidDate: repayment ? repayment.paymentDate : null, daysLate: repayment ? repayment.daysLate : 0 });
  }
  var seasonalPattern = {};
  for (var j = 0; j < 12; j++) {
    var monthRepayments = repayments.filter(function(r) { return new Date(r.paymentDate).getMonth() === j; });
    seasonalPattern[j] = { count: monthRepayments.length, total: monthRepayments.reduce(function(sum, r) { return sum + r.amount; }, 0), onTime: monthRepayments.filter(function(r) { return !r.isLate; }).length };
  }
  return { success: true, analytics: analytics, paymentTimeline: timeline, seasonalPattern: seasonalPattern, totalPayments: repayments.length };
}

function generateDemoSchedules(loanId) {
  var loan = getDemoData().loans.find(function(l) { return l.id === loanId; });
  if (!loan) return [];
  var schedules = [];
  var now = new Date(2024, 0, 1);
  for (var i = 0; i < loan.term; i++) {
    var dueDate = new Date(now);
    if (loan.termType === 'weekly') dueDate.setDate(dueDate.getDate() + ((i + 1) * 7));
    else dueDate.setMonth(dueDate.getMonth() + (i + 1));
    var payment = getDemoData().repayments.find(function(r) { return r.loanId === loanId && new Date(r.paymentDate).getMonth() === dueDate.getMonth(); });
    schedules.push({ id: 'SCH' + (i+1), loanId: loanId, customerId: loan.customerId, dueDate: dueDate.toISOString(), expectedAmount: loan.termType === 'weekly' ? loan.weeklyPayment : loan.monthlyPayment, principalPortion: loan.principal / loan.term, interestPortion: (loan.totalRepayment - loan.principal) / loan.term, status: payment ? 'Paid' : (dueDate < new Date() ? 'Overdue' : 'Pending'), paidAmount: payment ? payment.amount : 0, paidDate: payment ? payment.paymentDate : '' });
  }
  return schedules;
}

function generateDemoSchedule(params) {
  var principal = parseFloat(params.principal), rate = parseFloat(params.interestRate), term = parseInt(params.term), termType = params.termType;
  var totalInterest = principal * (rate / 100) * (termType === 'weekly' ? term / 52 : term / 12);
  var totalRepayment = principal + totalInterest, periodicPayment = totalRepayment / term;
  var schedules = [], now = new Date();
  for (var i = 0; i < term; i++) {
    var dueDate = new Date(now);
    if (termType === 'weekly') dueDate.setDate(dueDate.getDate() + ((i + 1) * 7));
    else dueDate.setMonth(dueDate.getMonth() + (i + 1));
    schedules.push({ dueDate: dueDate.toISOString(), expectedAmount: Math.round(periodicPayment * 100) / 100, principalPortion: Math.round((principal / term) * 100) / 100, interestPortion: Math.round((totalInterest / term) * 100) / 100 });
  }
  return { success: true, count: schedules.length, schedules: schedules, totalRepayment: Math.round(totalRepayment * 100) / 100, periodicPayment: Math.round(periodicPayment * 100) / 100 };
}
