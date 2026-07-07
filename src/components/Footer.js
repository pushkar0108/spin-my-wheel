import * as React from 'react';
import Link from 'next/link';
import { useDispatch } from "react-redux";
import { setShowFeedbackModal } from "../redux/features/appSlice";

function Footer() {
  const dispatch = useDispatch();

  return (
    <footer className="site-footer">
      <div className="site-footer__inner">
        <div className="site-footer__brand">
          <Link href="/" className="logo logo--footer">
            <span className="logo-icon" aria-hidden="true"></span>
            <span className="logo-text">PickerWheel</span>
          </Link>
          <p className="site-footer__tagline">The free online custom wheel and random picker for games, raffles, and decisions.</p>
        </div>
        <nav className="site-footer__col" aria-label="Explore">
          <h3>Explore</h3>
          <ul>
            <li><Link href="/">Discover Wheels</Link></li>
            <li><Link href="/">Create Wheel</Link></li>
            <li><Link href="/blog">Blog</Link></li>
            <li>
              <a
                href="#"
                onClick={(e) => {
                  e.preventDefault();
                  dispatch(setShowFeedbackModal(true));
                }}
              >
                Feedback
              </a>
            </li>
          </ul>
        </nav>
        <nav className="site-footer__col" aria-label="Popular wheels">
          <h3>Popular Wheels</h3>
          <ul>
            <li><Link href="/truth-wheel">Truth &amp; Dare wheel</Link></li>
            <li><Link href="/lucky-7-wheel">Lucky 7 wheel</Link></li>
            <li><Link href="/random-decision-wheel">Random Decision wheel</Link></li>
            <li><Link href="/">Yes or No wheel</Link></li>
          </ul>
        </nav>
        <nav className="site-footer__col" aria-label="Company">
          <h3>Company</h3>
          <ul>
            <li><Link href="/about-us">About us</Link></li>
            <li><Link href="/terms">Our terms</Link></li>
            <li><Link href="/faq">FAQs</Link></li>
            <li><Link href="/terms">Privacy Policy</Link></li>
          </ul>
        </nav>
      </div>
      <div className="site-footer__bottom">
        <p>&copy; 2026 PickerWheel. All rights reserved.</p>
        <div className="site-footer__social">
          <a href="#" aria-label="Twitter">𝕏</a>
          <a href="https://www.facebook.com/profile.php?id=61559167377801&mibextid=LQQJ4d" target="_blank" rel="noreferrer" aria-label="Facebook">f</a>
          <a href="https://www.instagram.com/pickerwheel.in/" target="_blank" rel="noreferrer" aria-label="Instagram">◎</a>
        </div>
      </div>
    </footer>
  );
}
export default Footer;
