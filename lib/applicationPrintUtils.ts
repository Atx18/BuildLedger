import html2canvas from "html2canvas";
import jsPDF from "jspdf";
import { toast } from "sonner";

export const handlePrintApplications = (selectedIds: string[]) => {
  if (selectedIds.length === 0) {
    toast.warning("Please select applications to print");
    return;
  }

  const printWindow = window.open("", "_blank");
  if (!printWindow) {
    toast.error("Unable to open print window");
    return;
  }

  try {
    const htmlContent = selectedIds
      .map((id) => {
        const element = document.getElementById(`print-layout-${id}`);
        return element ? `<div>${element.innerHTML}</div>` : "";
      })
      .filter(Boolean)
      .join("");

    printWindow.document.write(`
      <html>
        <head><title>Print Applications</title></head>
        <body>${htmlContent}</body>
      </html>
    `);
    
    printWindow.document.close();
    printWindow.focus();
    setTimeout(() => printWindow.print(), 500);
  } catch (error) {
    console.error("Print error:", error);
    toast.error("Failed to print applications");
  }
};

export const handleDownloadPDF = async (selectedIds: string[]) => {
  if (selectedIds.length === 0) {
    toast.warning("Please select applications to download");
    return;
  }

  try {
    for (const id of selectedIds) {
      const el = document.getElementById(`print-layout-${id}`);
      if (!el) continue;

      // Create a temporary container with converted colors
      const tempContainer = el.cloneNode(true) as HTMLElement;
      tempContainer.style.position = 'absolute';
      tempContainer.style.top = '-9999px';
      tempContainer.style.left = '-9999px';
      document.body.appendChild(tempContainer);

      // Convert oklch colors to hex/rgb equivalents and remove problematic CSS
      const convertColors = (element: HTMLElement) => {
        const allElements = element.querySelectorAll('*');
        allElements.forEach((elem) => {
          const htmlElem = elem as HTMLElement;
          const computedStyle = window.getComputedStyle(htmlElem);
          
          // Remove any CSS custom properties that might contain oklch
          htmlElem.style.removeProperty('--tw-bg-opacity');
          htmlElem.style.removeProperty('--tw-text-opacity');
          htmlElem.style.removeProperty('--tw-border-opacity');
          
          // Convert background color
          if (computedStyle.backgroundColor && computedStyle.backgroundColor !== 'rgba(0, 0, 0, 0)') {
            htmlElem.style.backgroundColor = computedStyle.backgroundColor;
          }
          
          // Convert text color
          if (computedStyle.color) {
            htmlElem.style.color = computedStyle.color;
          }
          
          // Convert border colors
          if (computedStyle.borderColor && computedStyle.borderColor !== 'rgba(0, 0, 0, 0)') {
            htmlElem.style.borderColor = computedStyle.borderColor;
          }

          // Force specific colors for common elements
          if (htmlElem.classList.contains('bg-white')) {
            htmlElem.style.backgroundColor = '#ffffff';
          }
          if (htmlElem.classList.contains('text-black') || htmlElem.classList.contains('text-gray-900')) {
            htmlElem.style.color = '#000000';
          }
          if (htmlElem.classList.contains('border-gray-300')) {
            htmlElem.style.borderColor = '#d1d5db';
          }
        });
      };

      convertColors(tempContainer);

      try {
        const canvas = await html2canvas(tempContainer, {
          scale: 1.5,
          useCORS: true,
          backgroundColor: "#ffffff",
          allowTaint: true,
          foreignObjectRendering: false,
          ignoreElements: (element) => {
            // Skip elements that might have problematic colors
            return element.classList?.contains('oklch') || false;
          },
        });

        // Clean up temporary container
        document.body.removeChild(tempContainer);

        const imgData = canvas.toDataURL("image/png");
        const pdf = new jsPDF("p", "pt", "a4");
        const pageWidth = pdf.internal.pageSize.getWidth();
        const pageHeight = pdf.internal.pageSize.getHeight();
        const imgWidth = pageWidth;
        const imgHeight = (canvas.height * imgWidth) / canvas.width;

        let position = 0;
        let remainingHeight = imgHeight;

        while (remainingHeight > 0) {
          pdf.addImage(imgData, "PNG", 0, position, imgWidth, imgHeight);
          remainingHeight -= pageHeight;
          position -= pageHeight;
          if (remainingHeight > 0) pdf.addPage();
        }

        pdf.save(`application-${id}.pdf`);
      } catch (canvasError) {
        // Clean up temporary container in case of error
        if (document.body.contains(tempContainer)) {
          document.body.removeChild(tempContainer);
        }
        
        // Fallback: Use browser's print functionality
        console.warn("html2canvas failed, falling back to print:", canvasError);
        const printWindow = window.open("", "_blank");
        if (printWindow) {
          const htmlContent = el.innerHTML;
          printWindow.document.write(`
            <html>
              <head>
                <title>Application ${id}</title>
                <style>
                  * { color: #000 !important; background: #fff !important; border-color: #ccc !important; }
                  body { font-family: Arial, sans-serif; margin: 20px; }
                </style>
              </head>
              <body>${htmlContent}</body>
            </html>
          `);
          printWindow.document.close();
          printWindow.focus();
          setTimeout(() => printWindow.print(), 500);
        }
      }
    }
    toast.success(`Downloaded ${selectedIds.length} PDF(s) successfully`);
  } catch (error) {
    console.error("PDF generation error:", error);
    toast.error("Failed to generate PDFs. Please try using the print function instead.");
  }
};