import { useState } from 'react';
import { SubTabs } from './AdminUI';
import ServicesTab from './ServicesTab';
import CasesTab from './CasesTab';
import TestimonialsTab from './TestimonialsTab';

const PortfolioModule = () => {
  const [tab, setTab] = useState('services');
  return (
    <div data-testid="portfolio-module">
      <h2 className="font-outfit font-semibold text-lg text-white mb-4">Servicios y Portafolio</h2>
      <SubTabs
        tabs={[
          { id: 'services', label: 'Servicios' },
          { id: 'cases', label: 'Casos de Éxito' },
          { id: 'testimonials', label: 'Testimonios' },
        ]}
        active={tab}
        onChange={setTab}
      />
      {tab === 'services' && <ServicesTab />}
      {tab === 'cases' && <CasesTab />}
      {tab === 'testimonials' && <TestimonialsTab />}
    </div>
  );
};

export default PortfolioModule;
