import { WHATSAPP_NUMBER } from '../config';

/** Opens WhatsApp (app on mobile, WhatsApp Web / desktop app on computers) with a pre-filled message. */
export const buildWhatsAppLink = (productName?: string) => {
  const message = productName
    ? `Hello Lily Heaven! I'm interested in purchasing ${productName}. Could you please provide more details?`
    : 'Hello Lily Heaven! I would like to know more about your products.';
  return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
};

export const whatsappDisplayNumber = () => `+${WHATSAPP_NUMBER.replace(/^(\d{2})(\d{2})(\d{3})(\d{4})$/, '$1 $2 $3 $4')}`;
