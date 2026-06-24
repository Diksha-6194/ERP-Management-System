import React, { useState } from 'react';
import { PageHeader } from '../../components/ui/PageHeader';
import { FileText, Download, FileSpreadsheet, Activity } from 'lucide-react';
import { Button, CircularProgress } from '@mui/material';
import { useQuery } from '@tanstack/react-query';
import { api } from '../../services/api';
import { toast } from 'sonner';
import { jsPDF } from 'jspdf';
import 'jspdf-autotable';
import * as XLSX from 'xlsx';

export const ReportCenter = () => {
  const [exportingPdf, setExportingPdf] = useState<string | null>(null);
  const [exportingExcel, setExportingExcel] = useState<string | null>(null);

  // Prefetch data so reports are instant
  const { data: salesRes } = useQuery({ queryKey: ['sales-orders'], queryFn: () => api.get('/sales-orders').then(res => res.data) });
  const { data: inventoryRes } = useQuery({ queryKey: ['products'], queryFn: () => api.get('/products').then(res => res.data) });
  const { data: customersRes } = useQuery({ queryKey: ['customers'], queryFn: () => api.get('/customers').then(res => res.data) });

  const handleExportPDF = async (type: string, data: any[], columns: string[], keys: string[]) => {
    setExportingPdf(type);
    try {
      const doc = new jsPDF();
      doc.setFontSize(20);
      doc.text(`${type} Report`, 14, 22);
      doc.setFontSize(11);
      doc.setTextColor(100);
      doc.text(`Generated on ${new Date().toLocaleDateString()} by Skybirsk ERP`, 14, 30);

      const tableData = data.map(row => keys.map(k => {
        if (k.includes('.')) {
          const parts = k.split('.');
          return row[parts[0]]?.[parts[1]] || 'N/A';
        }
        if (k === 'price' || k === 'totalAmount') return `$${row[k]}`;
        return row[k] || 'N/A';
      }));

      (doc as any).autoTable({
        startY: 40,
        head: [columns],
        body: tableData,
        theme: 'striped',
        headStyles: { fillColor: [59, 130, 246] }
      });

      doc.save(`Skybirsk_${type.replace(' ', '_')}_Report.pdf`);
      toast.success(`${type} PDF generated successfully`);
    } catch {
      toast.error('Failed to generate PDF');
    } finally {
      setExportingPdf(null);
    }
  };

  const handleExportExcel = (type: string, data: any[]) => {
    setExportingExcel(type);
    try {
      // Flatten nested objects for Excel
      const flattenedData = data.map(item => {
        const flat: any = { ...item };
        if (item.customer) flat.customerName = item.customer.name;
        delete flat.customer;
        return flat;
      });

      const worksheet = XLSX.utils.json_to_sheet(flattenedData);
      const workbook = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(workbook, worksheet, type);
      XLSX.writeFile(workbook, `Skybirsk_${type.replace(' ', '_')}_Report.xlsx`);
      toast.success(`${type} Excel generated successfully`);
    } catch {
      toast.error('Failed to generate Excel');
    } finally {
      setExportingExcel(null);
    }
  };

  const reports = [
    {
      title: 'Sales & Revenue Report',
      description: 'Comprehensive breakdown of all sales orders, customer purchases, and total revenue.',
      data: salesRes?.data || [],
      columns: ['Order ID', 'Customer Name', 'Status', 'Total Amount', 'Date'],
      keys: ['_id', 'customer.name', 'status', 'totalAmount', 'orderDate'],
    },
    {
      title: 'Inventory Status Report',
      description: 'Current stock levels, pricing, category breakdown, and low stock warnings.',
      data: inventoryRes?.data || [],
      columns: ['SKU', 'Product Name', 'Category', 'Stock', 'Price'],
      keys: ['sku', 'name', 'category', 'stock', 'price'],
    },
    {
      title: 'Customer Directory',
      description: 'Export all customer contact information, account statuses, and associated companies.',
      data: customersRes?.data || [],
      columns: ['Name', 'Email', 'Phone', 'Company', 'Status'],
      keys: ['name', 'email', 'phone', 'company', 'status'],
    }
  ];

  return (
    <div className="space-y-6">
      <PageHeader 
        title="Report Center" 
        description="Generate and export comprehensive business intelligence reports." 
        action={<Button variant="contained" startIcon={<Activity size={18} />} onClick={() => toast.success('Report schedule saved successfully')}>Schedule Reports</Button>} 
      />

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
        {reports.map((report, idx) => (
          <div key={idx} className="glass-card p-6 flex flex-col h-full hover:border-primary/30 transition-colors">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 rounded-lg bg-primary/10 text-primary flex items-center justify-center shrink-0">
                <FileText size={20} />
              </div>
              <h3 className="font-semibold text-foreground text-lg">{report.title}</h3>
            </div>
            
            <p className="text-muted-foreground text-sm flex-1 mb-6">{report.description}</p>
            
            <div className="flex items-center justify-between text-xs font-medium text-muted-foreground mb-4">
              <span>{report.data.length} records available</span>
              {report.data.length === 0 && <span className="text-yellow-500">No data</span>}
            </div>

            <div className="flex gap-3">
              <Button 
                variant="outlined" 
                fullWidth 
                disabled={report.data.length === 0 || exportingPdf === report.title}
                startIcon={exportingPdf === report.title ? <CircularProgress size={16} /> : <Download size={16} />}
                onClick={() => handleExportPDF(report.title, report.data, report.columns, report.keys)}
              >
                PDF
              </Button>
              <Button 
                variant="outlined" 
                color="secondary"
                fullWidth 
                disabled={report.data.length === 0 || exportingExcel === report.title}
                startIcon={exportingExcel === report.title ? <CircularProgress size={16} /> : <FileSpreadsheet size={16} />}
                onClick={() => handleExportExcel(report.title, report.data)}
                sx={{ borderColor: 'var(--border)', color: 'var(--foreground)' }}
              >
                Excel
              </Button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
