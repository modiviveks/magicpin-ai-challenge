import React, { useState, useEffect } from 'react';
import { Header } from './components/Header';
import { JudgeSimulatorView } from './components/JudgeSimulatorView';
import { WhatsAppSandbox } from './components/WhatsAppSandbox';
import { DatasetExplorer } from './components/DatasetExplorer';
import { ApiExplorer } from './components/ApiExplorer';
import { ArchitectureBrief } from './components/ArchitectureBrief';
import { CategoryContext, MerchantContext, CustomerContext, TriggerContext } from './types';

export default function App() {
  const [activeTab, setActiveTab] = useState<string>('judge');
  const [categories, setCategories] = useState<CategoryContext[]>([]);
  const [merchants, setMerchants] = useState<MerchantContext[]>([]);
  const [customers, setCustomers] = useState<CustomerContext[]>([]);
  const [triggers, setTriggers] = useState<TriggerContext[]>([]);
  const [isWarmingUp, setIsWarmingUp] = useState<boolean>(false);
  const [notification, setNotification] = useState<string | null>(null);

  const fetchDataset = async () => {
    try {
      const res = await fetch('/api/dataset');
      const data = await res.json();
      setCategories(data.categories || []);
      setMerchants(data.merchants || []);
      setCustomers(data.customers || []);
      setTriggers(data.triggers || []);
    } catch (err) {
      console.error('Error fetching dataset:', err);
    }
  };

  useEffect(() => {
    fetchDataset();
  }, []);

  const handleWarmup = async () => {
    setIsWarmingUp(true);
    try {
      const res = await fetch('/api/warmup', { method: 'POST' });
      const data = await res.json();
      await fetchDataset();
      setNotification(`Synchronized: ${data.counts.categories} Categories, ${data.counts.merchants} Merchants, ${data.counts.triggers} Triggers`);
      setTimeout(() => setNotification(null), 4000);
    } catch (err) {
      console.error('Error during warmup:', err);
    } finally {
      setIsWarmingUp(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col font-sans">
      <Header
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        datasetCounts={{
          categories: categories.length,
          merchants: merchants.length,
          customers: customers.length,
          triggers: triggers.length
        }}
        onWarmup={handleWarmup}
        isWarmingUp={isWarmingUp}
      />

      {notification && (
        <div className="bg-emerald-600/90 text-white text-xs font-semibold py-2 px-4 text-center shadow-lg transition animate-fade-in">
          {notification}
        </div>
      )}

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-6">
        {activeTab === 'judge' && <JudgeSimulatorView />}
        {activeTab === 'chat' && (
          <WhatsAppSandbox
            categories={categories}
            merchants={merchants}
            triggers={triggers}
          />
        )}
        {activeTab === 'dataset' && (
          <DatasetExplorer
            categories={categories}
            merchants={merchants}
            customers={customers}
            triggers={triggers}
          />
        )}
        {activeTab === 'api' && <ApiExplorer />}
        {activeTab === 'brief' && <ArchitectureBrief />}
      </main>

      <footer className="border-t border-slate-900 bg-slate-950 py-4 text-center text-xs text-slate-500">
        <p>magicpin AI Challenge • Vera Merchant Assistant Engine • Built for AI Studio Sandbox</p>
      </footer>
    </div>
  );
}
