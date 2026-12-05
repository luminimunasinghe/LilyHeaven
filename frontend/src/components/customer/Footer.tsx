import { Link } from 'react-router-dom';
import { Facebook, Instagram, MessageCircle } from 'lucide-react';
import Logo from '../common/Logo';
import { buildWhatsAppLink, whatsappDisplayNumber } from '../../utils/whatsapp';

export default function Footer() {
  return (
    <footer className="mt-20 border-t border-line bg-pear/60">
      <div className="container-page grid gap-10 py-12 md:grid-cols-3">
        <div>
          <Logo />
          <p className="mt-4 max-w-xs text-sm text-ink-soft">Rings, earrings, necklaces, press-on nails and everyday accessories. Message us on WhatsApp to order.</p>
        </div>
        <div>
          <h3 className="text-lg">Explore</h3>
          <ul className="mt-3 space-y-2 text-sm text-ink-soft">
            <li><Link to="/shop" className="hover:text-ink">Shop all products</Link></li>
            <li><Link to="/categories" className="hover:text-ink">Browse categories</Link></li>
            <li><Link to="/contact" className="hover:text-ink">Contact us</Link></li>
          </ul>
        </div>
        <div>
          <h3 className="text-lg">Get in touch</h3>
          <p className="mt-3 text-sm text-ink-soft">WhatsApp: {whatsappDisplayNumber()}</p>
          <div className="mt-4 flex gap-3">
            <a href={buildWhatsAppLink()} target="_blank" rel="noopener noreferrer" aria-label="WhatsApp" className="grid h-10 w-10 place-items-center rounded-full bg-white text-ink shadow-soft hover:bg-mint"><MessageCircle className="h-5 w-5" /></a>
            {/* TODO: replace "#" with the shop's real social media links */}
            <a
                href="https://www.instagram.com/_lilyy_heaven?hvrq=MWJheGMwejBlenFsMA=="
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Instagram"
                className="grid h-10 w-10 place-items-center rounded-full bg-white text-ink shadow-soft hover:bg-mint"
            >
              <Instagram className="h-5 w-5" />
            </a>
            <a
                href="https://www.facebook.com/share/1N5mybz75F/"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Facebook"
                className="grid h-10 w-10 place-items-center rounded-full bg-white text-ink shadow-soft hover:bg-mint"
            >
              <Facebook className="h-5 w-5" />
            </a>
             </div>
        </div>
      </div>
      <div className="border-t border-line py-4 text-center text-xs text-ink-faint">© {new Date().getFullYear()} Lily Heaven. All rights reserved.</div>
    </footer>
  );
}
