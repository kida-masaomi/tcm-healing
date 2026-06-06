import html2canvas from 'html2canvas'

export function usePrescriptionExport() {
  async function exportAsImage(element: HTMLElement, filename = 'shenshi-chufang.png') {
    // Wait for fonts and images
    await new Promise((r) => setTimeout(r, 300))
    await document.fonts.ready

    const canvas = await html2canvas(element, {
      scale: 2,
      backgroundColor: '#FFF8F0',
      useCORS: true,
      logging: false,
      allowTaint: false,
    })

    const link = document.createElement('a')
    link.download = filename
    link.href = canvas.toDataURL('image/png')
    link.click()
  }

  return { exportAsImage }
}
