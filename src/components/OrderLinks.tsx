import { telegramLink, whatsappLink } from '../lib/order';
import './OrderLinks.css';

export function OrderLinks({ message, lead }: { message: string; lead: string }) {
  return (
    <p className="order">
      <span>{lead}</span>
      <a href={whatsappLink(message)} target="_blank" rel="noreferrer">WhatsApp</a>
      <a href={telegramLink(message)} target="_blank" rel="noreferrer">Telegram</a>
    </p>
  );
}
