import type { ReportData } from '../types';

/**
 * PDF 导出器 - 占位实现
 *
 * 注意：当前为占位实现，返回模拟的 Blob 对象。
 * 后续集成真实 PDF 生成库时，可替换以下实现：
 *
 * 推荐的 PDF 生成方案：
 * 1. jsPDF + html2canvas - 适合从 HTML 生成 PDF
 *    npm install jspdf html2canvas
 *
 * 2. @react-pdf/renderer - React 风格的 PDF 生成
 *    npm install @react-pdf/renderer
 *
 * 3. Puppeteer - 服务端渲染 PDF（需后端支持）
 *
 * 4. pdfmake - 声明式 PDF 生成
 *    npm install pdfmake
 *
 * 替换时只需修改 generatePdf 方法的内部实现，保持接口不变即可。
 */

export class PdfExporter {
  /**
   * 生成 PDF 文件（占位实现）
   * @param reportData 报表数据
   * @param filename 文件名（可选）
   * @returns Promise<Blob> PDF 文件的 Blob 对象
   *
   * TODO: 集成真实 PDF 生成库后，实现真正的 PDF 渲染逻辑
   */
  static async generatePdf(reportData: ReportData, filename?: string): Promise<Blob> {
    await new Promise((resolve) => setTimeout(resolve, 1500));

    const reportTitle = this.getReportTitle(reportData);
    const reportDate = new Date().toLocaleDateString('zh-CN');
    const defaultFilename = `${reportTitle}_${reportDate.replace(/\//g, '-')}.pdf`;
    const finalFilename = filename || defaultFilename;

    const pdfContent = this.generatePdfContent(reportData, finalFilename);

    const blob = new Blob([pdfContent], { type: 'application/pdf' });

    Object.defineProperty(blob, 'name', { value: finalFilename, writable: false });

    return blob;
  }

  /**
   * 触发浏览器下载
   * @param blob PDF Blob 对象
   * @param filename 下载文件名
   */
  static downloadPdf(blob: Blob, filename: string): void {
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  }

  /**
   * 导出为 Excel（占位实现接口）
   * TODO: 后续集成 exceljs 或 xlsx 库实现
   */
  static async generateExcel(reportData: ReportData, filename?: string): Promise<Blob> {
    await new Promise((resolve) => setTimeout(resolve, 1000));

    const content = JSON.stringify(reportData, null, 2);
    const blob = new Blob([content], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
    return blob;
  }

  /**
   * 导出为 CSV（占位实现接口）
   * TODO: 后续实现真正的 CSV 格式化
   */
  static async generateCsv(reportData: ReportData, filename?: string): Promise<Blob> {
    await new Promise((resolve) => setTimeout(resolve, 500));

    const csvContent = this.generateCsvContent(reportData);
    const blob = new Blob(['\ufeff' + csvContent], { type: 'text/csv;charset=utf-8;' });
    return blob;
  }

  private static getReportTitle(reportData: ReportData): string {
    const typeTitles: Record<string, string> = {
      daily: 'OEE日报',
      weekly: 'OEE周报',
      custom: 'OEE自定义报表',
    };
    return typeTitles[reportData.config.type] || 'OEE报表';
  }

  private static generatePdfContent(reportData: ReportData, filename: string): string {
    const summary = reportData.summary;
    const content = `
%PDF-1.4
1 0 obj
<< /Type /Catalog /Pages 2 0 R >>
endobj
2 0 obj
<< /Type /Pages /Kids [3 0 R] /Count 1 >>
endobj
3 0 obj
<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Contents 4 0 R /Resources << /Font << /F1 5 0 R >> >> >>
endobj
4 0 obj
<< /Length 1000 >>
stream
BT
/F1 24 Tf
100 720 Td
(${this.getReportTitle(reportData)}) Tj
0 -40 Td
/F1 12 Tf
(生成时间: ${new Date().toLocaleString('zh-CN')}) Tj
0 -30 Td
(OEE: ${summary.oee.toFixed(2)}%) Tj
0 -20 Td
(可用率: ${summary.availability.toFixed(2)}%) Tj
0 -20 Td
(表现性: ${summary.performance.toFixed(2)}%) Tj
0 -20 Td
(质量率: ${summary.quality.toFixed(2)}%) Tj
0 -40 Td
(注: 此为占位PDF实现，后续将集成完整PDF生成库) Tj
ET
endstream
endobj
5 0 obj
<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>
endobj
xref
0 6
0000000000 65535 f 
0000000010 00000 n 
0000000060 00000 n 
0000000111 00000 n 
0000000212 00000 n 
0000001250 00000 n 
trailer
<< /Size 6 /Root 1 0 R >>
startxref
1320
%%EOF
    `.trim();
    return content;
  }

  private static generateCsvContent(reportData: ReportData): string {
    const rows: string[] = [];

    rows.push('指标,数值');
    rows.push(`OEE,${reportData.summary.oee.toFixed(2)}%`);
    rows.push(`可用率,${reportData.summary.availability.toFixed(2)}%`);
    rows.push(`表现性,${reportData.summary.performance.toFixed(2)}%`);
    rows.push(`质量率,${reportData.summary.quality.toFixed(2)}%`);
    rows.push('');

    if (reportData.topReasons && reportData.topReasons.length > 0) {
      rows.push('Top 停机原因,次数,时长(分钟),占比(%)');
      reportData.topReasons.forEach((r) => {
        rows.push(`"${r.reason}",${r.count},${r.duration.toFixed(1)},${r.percentage.toFixed(2)}`);
      });
    }

    return rows.join('\n');
  }
}
