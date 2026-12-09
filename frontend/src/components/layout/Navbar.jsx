import { useLocation, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { GlassTabs } from '../liquid-glass/glass-tabs';
import Icon from '../ui/Icon';

export default function Navbar() {
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const { t } = useTranslation();
  const tabs = [
    { value: '/', label: t('nav.home', 'Home'), icon: <Icon name="home" /> },
    { value: '/news', label: t('nav.news', 'News'), icon: <Icon name="news" /> },
    { value: '/economy', label: 'Economy', icon: <Icon name="economy" /> },
    { value: '/weather', label: t('nav.weather', 'Weather'), icon: <Icon name="weather" /> },
    { value: '/festivals', label: 'Festivals', icon: <Icon name="festivals" /> },
    { value: '/education', label: 'Education', icon: <Icon name="education" /> },
  ];
  const aliases = { '/markets': '/economy', '/live': '/news', '/entertainment': '/news', '/current-affairs': '/news', '/map': '/', '/ai': '/', '/webcams': '/' };
  const active = aliases[pathname] || pathname;
  return <nav className="bm-nav" aria-label="Main navigation">
    <div className="bm-nav-inner">
      <div className="bm-nav-scroll">
        <GlassTabs size="lg" aria-label="Explore Bharat Monitor" options={tabs}
          value={tabs.some(tab => tab.value === active) ? active : null} onValueChange={navigate} />
      </div>
      <span className="bm-nav-caption">A clearer view of India</span>
    </div>
  </nav>;
}
