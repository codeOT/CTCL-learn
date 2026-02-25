import { PDFDocument, rgb, StandardFonts } from 'pdf-lib';

interface CertificateData {
  studentName: string;
  courseTitle: string;
  score: number;
  total: number;
}

export async function generateCertificate(data: CertificateData): Promise<Buffer> {
  const { studentName, courseTitle, score, total } = data;
  const percentage = Math.round((score / total) * 100);

  // Create a new PDF document
  const pdfDoc = await PDFDocument.create();
  
  // Add a page in landscape mode (Letter size: 792 x 612)
  const page = pdfDoc.addPage([792, 612]);
  
  // Load fonts
  const helveticaBold = await pdfDoc.embedFont(StandardFonts.HelveticaBold);
  const helvetica = await pdfDoc.embedFont(StandardFonts.Helvetica);

  const { width, height } = page.getSize();

  // Background color - light cream
  page.drawRectangle({
    x: 0,
    y: 0,
    width: width,
    height: height,
    color: rgb(0.973, 0.976, 0.980), // #f8f9fa
  });

  // Outer border (blue)
  page.drawRectangle({
    x: 30,
    y: 30,
    width: width - 60,
    height: height - 60,
    borderColor: rgb(0.145, 0.388, 0.922), // #2563eb
    borderWidth: 4,
  });

  // Inner decorative border (light blue)
  page.drawRectangle({
    x: 40,
    y: 40,
    width: width - 80,
    height: height - 80,
    borderColor: rgb(0.376, 0.647, 0.980), // #60a5fa
    borderWidth: 1,
  });

  // Title "CERTIFICATE"
  page.drawText('CERTIFICATE', {
    x: width / 2 - helveticaBold.widthOfTextAtSize('CERTIFICATE', 42) / 2,
    y: height - 110,
    size: 42,
    font: helveticaBold,
    color: rgb(0.118, 0.227, 0.541), // #1e3a8a
  });

  // Subtitle "OF COMPLETION"
  const subtitleText = 'OF COMPLETION';
  page.drawText(subtitleText, {
    x: width / 2 - helvetica.widthOfTextAtSize(subtitleText, 24) / 2,
    y: height - 145,
    size: 24,
    font: helvetica,
    color: rgb(0.118, 0.227, 0.541),
  });

  // Decorative line
  page.drawLine({
    start: { x: width / 2 - 150, y: height - 160 },
    end: { x: width / 2 + 150, y: height - 160 },
    thickness: 2,
    color: rgb(0.145, 0.388, 0.922), // #2563eb
  });

  // "This is to certify that"
  const certifyText = 'This is to certify that';
  page.drawText(certifyText, {
    x: width / 2 - helvetica.widthOfTextAtSize(certifyText, 16) / 2,
    y: height - 210,
    size: 16,
    font: helvetica,
    color: rgb(0.216, 0.255, 0.318), // #374151
  });

  // Student name (bold, larger, blue)
  page.drawText(studentName, {
    x: width / 2 - helveticaBold.widthOfTextAtSize(studentName, 32) / 2,
    y: height - 255,
    size: 32,
    font: helveticaBold,
    color: rgb(0.118, 0.227, 0.541), // #1e3a8a
  });

  // "has successfully completed the course"
  const completedText = 'has successfully completed the course';
  page.drawText(completedText, {
    x: width / 2 - helvetica.widthOfTextAtSize(completedText, 16) / 2,
    y: height - 295,
    size: 16,
    font: helvetica,
    color: rgb(0.216, 0.255, 0.318),
  });

  // Course title (bold, blue)
  page.drawText(courseTitle, {
    x: width / 2 - helveticaBold.widthOfTextAtSize(courseTitle, 22) / 2,
    y: height - 335,
    size: 22,
    font: helveticaBold,
    color: rgb(0.145, 0.388, 0.922), // #2563eb
  });

  // Score (green)
  const scoreText = `with a score of ${score}/${total} (${percentage}%)`;
  page.drawText(scoreText, {
    x: width / 2 - helveticaBold.widthOfTextAtSize(scoreText, 18) / 2,
    y: height - 375,
    size: 18,
    font: helveticaBold,
    color: rgb(0.020, 0.588, 0.412), // #059669
  });

  // Date of completion
  const currentDate = new Date().toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  });
  const dateText = `Date of Completion: ${currentDate}`;
  page.drawText(dateText, {
    x: width / 2 - helvetica.widthOfTextAtSize(dateText, 14) / 2,
    y: height - 430,
    size: 14,
    font: helvetica,
    color: rgb(0.216, 0.255, 0.318),
  });

 



  // Achievement seal/badge (circle with text)
  const centerX = width / 2;
  const centerY = 130;
  
  // Draw circle
  page.drawCircle({
    x: centerX,
    y: centerY,
    size: 40,
    borderColor: rgb(0.118, 0.227, 0.541), // #1e3a8a
    borderWidth: 3,
    color: rgb(0.145, 0.388, 0.922), // #2563eb
  });

  // "PASSED" text
  const passedText = 'PASSED';
  page.drawText(passedText, {
    x: centerX - helveticaBold.widthOfTextAtSize(passedText, 14) / 2,
    y: centerY + 3,
    size: 14,
    font: helveticaBold,
    color: rgb(1, 1, 1), // white
  });

  // Percentage
  const percentText = `${percentage}%`;
  page.drawText(percentText, {
    x: centerX - helvetica.widthOfTextAtSize(percentText, 10) / 2,
    y: centerY - 12,
    size: 10,
    font: helvetica,
    color: rgb(1, 1, 1), // white
  });

  // Serialize the PDF to bytes
  const pdfBytes = await pdfDoc.save();
  
  return Buffer.from(pdfBytes);
}