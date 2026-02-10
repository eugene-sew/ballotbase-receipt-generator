import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { Resend } from 'resend';
import htmlPdf from 'html-pdf-node';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3002;

// Initialize Resend
const resend = new Resend(process.env.RESEND_API_KEY);

// Middleware
app.use(cors({
  origin: '*', // Frontend URL
  // credentials: true
}));
app.use(express.json({ limit: '50mb' }));

// Function to generate PDF receipt HTML template
function generatePDFHTML(receiptData) {
  const { invoiceNumber, date, client, items, signatureDataUrl, notes, documentType = 'RECEIPT' } = receiptData;
  const total = items.reduce((sum, item) => sum + (item.cost * item.quantity), 0);
  const subtotal = total; // No tax in this simple version
  const tax = 0;

  const itemsRows = items.map(item => `
    <tr>
      <td style="padding: 12px 8px; border-bottom: 1px solid #e5e7eb;">${item.description}</td>
      <td style="padding: 12px 8px; border-bottom: 1px solid #e5e7eb; text-align: center;">${item.quantity}</td>
      <td style="padding: 12px 8px; border-bottom: 1px solid #e5e7eb; text-align: right;">₵${item.cost.toFixed(2)}</td>
      <td style="padding: 12px 8px; border-bottom: 1px solid #e5e7eb; text-align: right;">₵${(item.quantity * item.cost).toFixed(2)}</td>
    </tr>
  `).join('');

  return `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="UTF-8">
      <style>
        * { margin: 0; padding: 0; box-sizing: border-box; }
        body { 
          font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
          padding: 40px;
          background: white;
        }
        .receipt {
          max-width: 800px;
          margin: 0 auto;
          background: white;
          padding: 60px;
          border: 1px solid #e5e7eb;
          border-radius: 8px;
        }
        .header {
          display: flex;
          justify-content: space-between;
          align-items: flex-start;
          margin-bottom: 40px;
          padding-bottom: 20px;
          border-bottom: 2px solid #2270EC;
        }
        .logo-section {
          display: flex;
          align-items: center;
          gap: 12px;
        }
        .logo {
          width: 40px;
          height: 40px;
          object-fit: contain;
        }
        .company-name {
          font-size: 24px;
          font-weight: bold;
          color: #111827;
        }
        .tagline {
          color: #2270EC;
          font-size: 13px;
          margin-top: 2px;
        }
        .receipt-label {
          text-align: right;
        }
        .receipt-title {
          font-size: 36px;
          font-weight: 300;
          color: #e5e7eb;
          letter-spacing: 4px;
        }
        .invoice-meta {
          font-size: 13px;
          color: #6b7280;
          margin-top: 8px;
        }
        .info-section {
          display: flex;
          justify-content: space-between;
          margin-bottom: 40px;
        }
        .info-block h3 {
          font-size: 11px;
          color: #9ca3af;
          text-transform: uppercase;
          font-weight: 600;
          margin-bottom: 8px;
        }
        .info-block p {
          font-size: 14px;
          color: #111827;
          line-height: 1.6;
        }
        .company-info {
          color: #2270EC;
          font-weight: 500;
        }
        table {
          width: 100%;
          border-collapse: collapse;
          margin-bottom: 30px;
        }
        thead th {
          background: #f9fafb;
          padding: 12px 8px;
          text-align: left;
          font-size: 11px;
          font-weight: 600;
          color: #6b7280;
          text-transform: uppercase;
          border-bottom: 2px solid #e5e7eb;
        }
        thead th:nth-child(2),
        thead th:nth-child(3),
        thead th:nth-child(4) {
          text-align: right;
        }
        tbody td {
          font-size: 14px;
          color: #374151;
        }
        .totals {
          margin-left: auto;
          width: 300px;
          margin-top: 20px;
        }
        .totals-row {
          display: flex;
          justify-content: space-between;
          padding: 8px 0;
          font-size: 14px;
        }
        .totals-row.subtotal,
        .totals-row.tax {
          color: #6b7280;
        }
        .totals-row.total {
          border-top: 2px solid #e5e7eb;
          margin-top: 8px;
          padding-top: 16px;
          font-size: 18px;
          font-weight: bold;
        }
        .totals-row.total .amount {
          color: #2270EC;
          font-size: 24px;
        }
        .footer {
          display: flex;
          justify-content: space-between;
          margin-top: 40px;
          padding-top: 20px;
          border-top: 1px solid #e5e7eb;
        }
        .notes {
          flex: 1;
        }
        .notes h3 {
          font-size: 11px;
          color: #9ca3af;
          text-transform: uppercase;
          font-weight: 600;
          margin-bottom: 8px;
        }
        .notes p {
          font-size: 13px;
          color: #6b7280;
          line-height: 1.6;
        }
        .signature {
          text-align: right;
          width: 200px;
        }
        .signature h3 {
          font-size: 11px;
          color: #9ca3af;
          text-transform: uppercase;
          font-weight: 600;
          margin-bottom: 12px;
        }
        .signature-img {
          max-width: 180px;
          height: 60px;
          object-fit: contain;
        }
      </style>
    </head>
    <body>
      <div class="receipt">
        <div class="header">
          <div class="logo-section">
            <img src="https://res.cloudinary.com/dsmezexhc/image/upload/v1770728678/bblogo_gra_upachd.png" class="logo" />
            <div>
              <div class="company-name">BallotBase</div>
              <div class="tagline">Secure Voting Platforms</div>
            </div>
          </div>
          <div class="receipt-label">
            <div class="receipt-title">${documentType}</div>
            <div class="invoice-meta">
              <strong>#${invoiceNumber}</strong><br>
              ${new Date(date).toLocaleDateString('en-US', { year: 'numeric', month: '2-digit', day: '2-digit' })}
            </div>
          </div>
        </div>

        <div class="info-section">
          <div class="info-block">
            <h3>FROM</h3>
            <p class="company-info">
              <strong>BallotBase Inc.</strong><br>
              Ho, Ghana<br>
              support@ballotbase.site
            </p>
          </div>
          <div class="info-block" style="text-align: right;">
            <h3>BILL TO</h3>
            <p>
              <strong>${client.name || 'N/A'}</strong><br>
              ${client.email || ''}<br>
              ${client.address || ''}<br>
              ${client.city && client.zip ? `${client.city}, ${client.zip}` : (client.city || client.zip || '')}
            </p>
          </div>
        </div>

        <table>
          <thead>
            <tr>
              <th>SERVICE / DESCRIPTION</th>
              <th style="text-align: center;">QTY</th>
              <th style="text-align: right;">PRICE</th>
              <th style="text-align: right;">TOTAL</th>
            </tr>
          </thead>
          <tbody>
            ${itemsRows}
          </tbody>
        </table>

        <div class="totals">
          <div class="totals-row subtotal">
            <span>Subtotal</span>
            <span>₵${subtotal.toFixed(2)}</span>
          </div>
          <div class="totals-row tax">
            <span>Tax (0%)</span>
            <span>₵${tax.toFixed(2)}</span>
          </div>
          <div class="totals-row total">
            <span>Total</span>
            <span class="amount">₵${total.toFixed(2)}</span>
          </div>
        </div>

        <div class="footer">
          <div class="notes">
            <h3>NOTES</h3>
            <p>${notes || 'Payment due within 30 days.'}<br><br>Thank you for choosing BallotBase for your election needs.</p>
          </div>
          ${signatureDataUrl ? `
          <div class="signature">
            <h3>AUTHORIZED SIGNATURE</h3>
            <img src="${signatureDataUrl}" alt="Signature" class="signature-img" />
          </div>
          ` : ''}
        </div>
      </div>
    </body>
    </html>
  `;
}

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', message: 'Backend is running' });
});

// Send email endpoint with PDF attachment
app.post('/api/send-email', async (req, res) => {
  try {
    const { receiptData } = req.body;
    
    if (!receiptData) {
      return res.status(400).json({ error: 'Receipt data is required' });
    }

    const docType = receiptData.documentType || 'RECEIPT';
    const docName = docType.charAt(0) + docType.slice(1).toLowerCase(); // Receipt, Invoice, Quote

    if (!receiptData.client?.email) {
      return res.status(400).json({ error: 'Client email is required' });
    }

    // Construct email HTML (simpler version for email body)
    const total = receiptData.items.reduce((sum, item) => sum + (item.cost * item.quantity), 0);
    const itemsHtml = receiptData.items.map(item => `
      <tr>
        <td style="padding: 8px; border-bottom: 1px solid #ddd;">${item.description}</td>
        <td style="padding: 8px; border-bottom: 1px solid #ddd; text-align: center;">${item.quantity}</td>
        <td style="padding: 8px; border-bottom: 1px solid #ddd; text-align: right;">₵${item.cost.toFixed(2)}</td>
        <td style="padding: 8px; border-bottom: 1px solid #ddd; text-align: right;">₵${(item.quantity * item.cost).toFixed(2)}</td>
      </tr>
    `).join('');

    const emailHtmlContent = `
      <div style="font-family: sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; color: #333;">
        <h1 style="color: #2270EC;">BallotBase ${docName}</h1>
        <p>Dear ${receiptData.client.name},</p>
        <p>Thank you for your business. Please find your ${docName.toLowerCase()} <strong>#${receiptData.invoiceNumber}</strong> attached as a PDF.</p>
        
        <table style="width: 100%; border-collapse: collapse; margin-top: 20px;">
          <thead>
            <tr style="background-color: #eef6ff; color: #1648a0;">
              <th style="padding: 8px; text-align: left;">Description</th>
              <th style="padding: 8px; text-align: center;">Qty</th>
              <th style="padding: 8px; text-align: right;">Cost</th>
              <th style="padding: 8px; text-align: right;">Total</th>
            </tr>
          </thead>
          <tbody>
            ${itemsHtml}
          </tbody>
          <tfoot>
            <tr>
              <td colspan="3" style="padding: 12px; text-align: right; font-weight: bold;">Total:</td>
              <td style="padding: 12px; text-align: right; font-weight: bold; color: #2270EC;">₵${total.toFixed(2)}</td>
            </tr>
          </tfoot>
        </table>

        <p style="margin-top: 30px; font-size: 12px; color: #666;">
          BallotBase Inc.<br/>
          Ho, Ghana<br/>
          support@ballotbase.site
        </p>
      </div>
    `;

    // Generate PDF
    console.log('Generating PDF for receipt:', receiptData.invoiceNumber);
    const pdfHTML = generatePDFHTML(receiptData);
    const options = { 
      format: 'A4',
      margin: { top: '10mm', right: '10mm', bottom: '10mm', left: '10mm' }
    };
    
    const file = { content: pdfHTML };
    const pdfBuffer = await htmlPdf.generatePdf(file, options);
    
    console.log('PDF generated successfully, size:', pdfBuffer.length, 'bytes');

    // Send email via Resend with PDF attachment
    const { data, error } = await resend.emails.send({
      from: process.env.RESEND_FROM_EMAIL,
      to: [receiptData.client.email],
      subject: `${docName} #${receiptData.invoiceNumber} from BallotBase`,
      html: emailHtmlContent,
      attachments: [
        {
          filename: `${docName}-${receiptData.invoiceNumber}.pdf`,
          content: pdfBuffer
        }
      ]
    });

    if (error) {
      console.error('Resend API error:', error);
      return res.status(500).json({ error: error.message || 'Failed to send email' });
    }

    console.log('Email sent successfully to:', receiptData.client.email);
    res.json({ 
      success: true, 
      messageId: data.id,
      message: `Email sent to ${receiptData.client.email} with PDF attachment` 
    });

  } catch (error) {
    console.error('Email sending error:', error);
    res.status(500).json({ 
      error: error.message || 'Internal server error' 
    });
  }
});

// Start server
app.listen(PORT, () => {
  console.log(`🚀 Backend server running on http://localhost:${PORT}`);
  console.log(`📧 Resend API configured: ${process.env.RESEND_API_KEY ? 'Yes' : 'No'}`);
});
