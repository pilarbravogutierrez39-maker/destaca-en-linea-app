import { useState } from 'react';
import { Users, Send } from 'lucide-react';
import ContactsTab from './ContactsTab';
import CampaignsTab from './CampaignsTab';

const TABS = [
  { id: 'campaigns', label: 'Campañas', icon: Send },
  { id: 'contacts', label: 'Base de datos de contactos', icon: Users },
];

const MarketingModule = () => {
  const [tab, setTab] = useState('campaigns');
  return (
    <div data-testid="marketing-module">
      <div className="mb-6">
        <h2 className="font-outfit font-semibold text-lg text-white">Marketing por email</h2>
        <p className="text-sm text-slate-400">Gestiona tus contactos y envía correos informativos con seguimiento de aperturas y clics.</p>
      </div>
      <div className="flex gap-2 mb-6 overflow-x-auto">
        {TABS.map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            onClick={() => setTab(id)}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium whitespace-nowrap transition-colors ${
              tab === id ? 'bg-violet-600 text-white' : 'bg-slate-800/60 text-slate-400 hover:text-white'
            }`}
            data-testid={`marketing-tab-${id}`}
          >
            <Icon size={15} />
            {label}
          </button>
        ))}
      </div>
      {tab === 'contacts' ? <ContactsTab /> : <CampaignsTab />}
    </div>
  );
};

export default MarketingModule;
