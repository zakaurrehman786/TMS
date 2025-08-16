// Export timetable as PDF using jsPDF and html2canvas
// Assumes timetable is in an element with id 'timetable-section' or similar

document.addEventListener('DOMContentLoaded', function() {
  const exportBtn = document.querySelector('.sidebar-btn.export');
  if (!exportBtn) return;
  exportBtn.addEventListener('click', function() {
    const timetableSection = document.querySelector('.dashboard-content');
    if (!timetableSection) {
      alert('Timetable section not found!');
      return;
    }
    // Use global html2canvas and jsPDF from CDN
    html2canvas(timetableSection).then(function(canvas) {
      const imgData = canvas.toDataURL('image/png');
      const pdf = new window.jspdf.jsPDF({ orientation: 'landscape', unit: 'pt', format: 'a4' });
      const pageWidth = pdf.internal.pageSize.getWidth();
      const imgWidth = pageWidth;
      const imgHeight = canvas.height * (imgWidth / canvas.width);
      pdf.addImage(imgData, 'PNG', 0, 0, imgWidth, imgHeight);
      pdf.save('timetable.pdf');
    });
  });
});
