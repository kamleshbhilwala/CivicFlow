import { jsPDF } from 'jspdf';
import { ComplaintData, ComplaintLanguage } from '../types';

export const generateComplaintPdf = async (
    complaint: ComplaintData
): Promise<void> => {
    const doc = new jsPDF();
    const { generatedLetter, language, type, locationDetails, signature } = complaint;

    // Font Mapping for Indian Languages
    // Using generic Noto Sans Devanagari for common languages to save bandwidth if possible, 
    // but specific scripts need specific fonts.
    // Google Fonts URLs allow downloading ttf.

    let fontUrl = '';
    let fontName = 'NotoSans';

    switch (language) {
        case ComplaintLanguage.GUJARATI:
            // For stability, use a known working CDN for Noto Sans Gujarati
            fontUrl = 'https://raw.githubusercontent.com/googlefonts/noto-fonts/main/hinted/ttf/NotoSansGujarati/NotoSansGujarati-Regular.ttf';
            fontName = 'NotoSansGujarati';
            break;
        case ComplaintLanguage.HINDI:
        case ComplaintLanguage.MARATHI:
            fontUrl = 'https://raw.githubusercontent.com/googlefonts/noto-fonts/main/hinted/ttf/NotoSansDevanagari/NotoSansDevanagari-Regular.ttf';
            fontName = 'NotoSansDevanagari';
            break;
        case ComplaintLanguage.BENGALI:
            fontUrl = 'https://raw.githubusercontent.com/googlefonts/noto-fonts/main/hinted/ttf/NotoSansBengali/NotoSansBengali-Regular.ttf';
            fontName = 'NotoSansBengali';
            break;
        case ComplaintLanguage.TAMIL:
            fontUrl = 'https://raw.githubusercontent.com/googlefonts/noto-fonts/main/hinted/ttf/NotoSansTamil/NotoSansTamil-Regular.ttf';
            fontName = 'NotoSansTamil';
            break;
        case ComplaintLanguage.TELUGU:
            fontUrl = 'https://raw.githubusercontent.com/googlefonts/noto-fonts/main/hinted/ttf/NotoSansTelugu/NotoSansTelugu-Regular.ttf';
            fontName = 'NotoSansTelugu';
            break;
        case ComplaintLanguage.KANNADA:
            fontUrl = 'https://raw.githubusercontent.com/googlefonts/noto-fonts/main/hinted/ttf/NotoSansKannada/NotoSansKannada-Regular.ttf';
            fontName = 'NotoSansKannada';
            break;
        case ComplaintLanguage.MALAYALAM:
            fontUrl = 'https://raw.githubusercontent.com/googlefonts/noto-fonts/main/hinted/ttf/NotoSansMalayalam/NotoSansMalayalam-Regular.ttf';
            fontName = 'NotoSansMalayalam';
            break;
        case ComplaintLanguage.PUNJABI:
            fontUrl = 'https://raw.githubusercontent.com/googlefonts/noto-fonts/main/hinted/ttf/NotoSansGurmukhi/NotoSansGurmukhi-Regular.ttf';
            fontName = 'NotoSansGurmukhi';
            break;
        default:
            // English or fallback
            // We still load Noto Sans Regular for better Unicode support than default PDF font
            fontUrl = 'https://raw.githubusercontent.com/googlefonts/noto-fonts/main/hinted/ttf/NotoSans/NotoSans-Regular.ttf';
            fontName = 'NotoSans';
            break;
    }

    try {
        // Fetch the font
        const response = await fetch(fontUrl);
        if (!response.ok) throw new Error("Failed to load font");
        const fontBuffer = await response.arrayBuffer();

        // Convert to Base64 (simple implementation for browser)
        const base64String = btoa(new Uint8Array(fontBuffer).reduce((data, byte) => data + String.fromCharCode(byte), ''));

        // Add Font to jsPDF
        doc.addFileToVFS(`${fontName}.ttf`, base64String);
        doc.addFont(`${fontName}.ttf`, fontName, "normal");
        doc.setFont(fontName);

        const splitText = doc.splitTextToSize(generatedLetter, 180);

        // Add text
        doc.text(splitText, 15, 20);

        // Add Signature if exists
        if (signature) {
            const lineHeight = 7; // Approx height per line in mm
            let yPos = 20 + (splitText.length * lineHeight) + 10;

            // Check if new page needed
            if (yPos > 250) {
                doc.addPage();
                yPos = 20;
            }

            doc.addImage(signature, 'PNG', 15, yPos, 40, 20);
        }

        doc.save(`Complaint_${type}_${locationDetails.city}.pdf`);
    } catch (e) {
        console.error("PDF Service Error", e);
        throw e;
    }
};
