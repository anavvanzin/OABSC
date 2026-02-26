import React, { useState, useEffect, useRef } from 'react';
import { 
  ShieldCheck, 
  Users, 
  FileText, 
  Search,
  Filter,
  Download,
  CheckCircle2,
  Clock,
  AlertTriangle,
  ExternalLink,
  MapPin,
  LayoutDashboard,
  Map as MapIcon,
  MessageSquare,
  Send,
  Loader2,
  ChevronRight,
  Mail,
  Phone,
  Copy,
  Check,
  Eye,
  Building2,
  Info,
  ArrowUpDown,
  ArrowUp,
  ArrowDown
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { masterData, Entity } from './data';
import Markdown from 'react-markdown';
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';

// Fix Leaflet default icon issue
delete (L.Icon.Default.prototype as any)._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
});

// --- Components ---

const Badge = ({ status }: { status: Entity['statusConfiabilidade'] }) => {
  const styles = {
    alto: 'bg-emerald-50 text-emerald-700 border-emerald-100',
    médio: 'bg-amber-50 text-amber-700 border-amber-100',
    baixo: 'bg-rose-50 text-rose-700 border-rose-100',
  };
  return (
    <span className={`text-[10px] uppercase font-bold px-2 py-0.5 rounded border ${styles[status]}`}>
      {status}
    </span>
  );
};

const ContactModal = ({ entity, onClose }: { entity: Entity | null, onClose: () => void }) => {
  const [copiedField, setCopiedField] = useState<'email' | 'phone' | 'address' | null>(null);

  if (!entity) return null;

  const handleCopy = (text: string, field: 'email' | 'phone' | 'address') => {
    navigator.clipboard.writeText(text);
    setCopiedField(field);
    setTimeout(() => setCopiedField(null), 2000);
  };

  return (
    <div className="fixed inset-0 bg-zinc-900/60 backdrop-blur-md z-[60] flex items-center justify-center p-4">
      <motion.div 
        initial={{ scale: 0.95, opacity: 0, y: 20 }}
        animate={{ scale: 1, opacity: 1, y: 0 }}
        className="bg-white rounded-3xl shadow-2xl w-full max-w-md overflow-hidden flex flex-col border border-white/20"
      >
        <div className="p-6 border-b border-zinc-100 flex items-center justify-between bg-zinc-900 text-white">
          <div>
            <h3 className="font-bold text-lg tracking-tight mb-1">Detalhes de Contato</h3>
            <p className="text-xs text-zinc-400 font-medium">{entity.instituicao}</p>
          </div>
          <button onClick={onClose} className="p-2 hover:bg-white/10 rounded-full transition-colors">
            <ChevronRight className="w-5 h-5 rotate-90" />
          </button>
        </div>

        <div className="p-6 space-y-6 bg-zinc-50">
          <div className="space-y-4">
            {/* Email Field */}
            <div className="bg-white p-4 rounded-2xl border border-zinc-200 shadow-sm">
              <div className="flex items-center gap-3 mb-2">
                <div className="p-2 bg-indigo-50 rounded-lg">
                  <Mail className="w-4 h-4 text-indigo-600" />
                </div>
                <span className="text-xs font-black text-zinc-400 uppercase tracking-widest">E-mail Institucional</span>
              </div>
              <div className="flex items-center justify-between gap-4 pl-11">
                <span className="text-sm font-bold text-zinc-900 break-all">{entity.email || 'Não informado'}</span>
                {entity.email && (
                  <button 
                    onClick={() => handleCopy(entity.email, 'email')}
                    className="p-2 text-zinc-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-xl transition-all"
                    title="Copiar E-mail"
                  >
                    {copiedField === 'email' ? <Check className="w-4 h-4 text-emerald-500" /> : <Copy className="w-4 h-4" />}
                  </button>
                )}
              </div>
            </div>

            {/* Phone Field */}
            <div className="bg-white p-4 rounded-2xl border border-zinc-200 shadow-sm">
              <div className="flex items-center gap-3 mb-2">
                <div className="p-2 bg-emerald-50 rounded-lg">
                  <Phone className="w-4 h-4 text-emerald-600" />
                </div>
                <span className="text-xs font-black text-zinc-400 uppercase tracking-widest">Telefone Principal</span>
              </div>
              <div className="flex items-center justify-between gap-4 pl-11">
                <span className="text-sm font-bold text-zinc-900">{entity.telefone || 'Não informado'}</span>
                {entity.telefone && (
                  <button 
                    onClick={() => handleCopy(entity.telefone, 'phone')}
                    className="p-2 text-zinc-400 hover:text-emerald-600 hover:bg-emerald-50 rounded-xl transition-all"
                    title="Copiar Telefone"
                  >
                    {copiedField === 'phone' ? <Check className="w-4 h-4 text-emerald-500" /> : <Copy className="w-4 h-4" />}
                  </button>
                )}
              </div>
            </div>
            
            {/* Address Field */}
            <div className="bg-white p-4 rounded-2xl border border-zinc-200 shadow-sm">
              <div className="flex items-center gap-3 mb-2">
                <div className="p-2 bg-rose-50 rounded-lg">
                  <MapPin className="w-4 h-4 text-rose-600" />
                </div>
                <span className="text-xs font-black text-zinc-400 uppercase tracking-widest">Endereço</span>
              </div>
              <div className="flex items-center justify-between gap-4 pl-11">
                <span className="text-sm font-bold text-zinc-900">{entity.endereco || 'Não informado'}</span>
                {entity.endereco && (
                  <button 
                    onClick={() => handleCopy(entity.endereco, 'address')}
                    className="p-2 text-zinc-400 hover:text-rose-600 hover:bg-rose-50 rounded-xl transition-all"
                    title="Copiar Endereço"
                  >
                    {copiedField === 'address' ? <Check className="w-4 h-4 text-emerald-500" /> : <Copy className="w-4 h-4" />}
                  </button>
                )}
              </div>
            </div>
            
            {/* Representative Info */}
            <div className="bg-white p-4 rounded-2xl border border-zinc-200 shadow-sm">
              <div className="flex items-center gap-3 mb-2">
                <div className="p-2 bg-amber-50 rounded-lg">
                  <Users className="w-4 h-4 text-amber-600" />
                </div>
                <span className="text-xs font-black text-zinc-400 uppercase tracking-widest">Representante</span>
              </div>
              <div className="pl-11">
                <div className="text-sm font-bold text-zinc-900">{entity.representante || 'Não informado'}</div>
                <div className="text-xs text-zinc-500 italic mt-0.5">{entity.cargo || 'Cargo não informado'}</div>
              </div>
            </div>
          </div>
        </div>

        <div className="p-4 border-t border-zinc-100 bg-white flex justify-end">
          <button 
            onClick={onClose}
            className="px-6 py-2.5 text-sm font-bold bg-zinc-900 text-white rounded-xl hover:bg-zinc-800 transition-all shadow-lg shadow-zinc-900/10"
          >
            Fechar
          </button>
        </div>
      </motion.div>
    </div>
  );
};

const DetailsModal = ({ entity, onClose }: { entity: Entity | null, onClose: () => void }) => {
  if (!entity) return null;

  return (
    <div className="fixed inset-0 bg-zinc-900/60 backdrop-blur-md z-[60] flex items-center justify-center p-4">
      <motion.div 
        initial={{ scale: 0.95, opacity: 0, y: 20 }}
        animate={{ scale: 1, opacity: 1, y: 0 }}
        className="bg-white rounded-3xl shadow-2xl w-full max-w-2xl overflow-hidden flex flex-col max-h-[90vh] border border-white/20"
      >
        <div className="p-6 border-b border-zinc-100 flex items-center justify-between bg-zinc-900 text-white">
          <div className="flex items-center gap-4">
            <div className={`w-12 h-12 rounded-2xl flex items-center justify-center ${entity.tipo === 'OAB' ? 'bg-indigo-500' : 'bg-emerald-500'}`}>
              <Building2 className="w-6 h-6 text-white" />
            </div>
            <div>
              <h3 className="font-bold text-xl tracking-tight mb-1">{entity.instituicao}</h3>
              <div className="flex items-center gap-2 text-xs font-medium">
                <span className="text-zinc-400">{entity.cidade} - {entity.macrorregiao}</span>
                <span className="w-1 h-1 bg-zinc-600 rounded-full" />
                <span className={entity.tipo === 'OAB' ? 'text-indigo-300' : 'text-emerald-300'}>{entity.tipo}</span>
              </div>
            </div>
          </div>
          <button onClick={onClose} className="p-2 hover:bg-white/10 rounded-full transition-colors">
            <ChevronRight className="w-6 h-6 rotate-90" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-6 bg-zinc-50 space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Responsável */}
            <div className="bg-white p-5 rounded-2xl border border-zinc-200 shadow-sm">
              <div className="flex items-center gap-3 mb-4">
                <div className="p-2 bg-amber-50 rounded-lg">
                  <Users className="w-4 h-4 text-amber-600" />
                </div>
                <h4 className="text-xs font-black text-zinc-400 uppercase tracking-widest">Responsável</h4>
              </div>
              <div>
                <div className="text-base font-bold text-zinc-900">{entity.representante || 'Não informado'}</div>
                <div className="text-sm text-zinc-500 italic mt-1">{entity.cargo || 'Cargo não informado'}</div>
              </div>
            </div>

            {/* Contatos */}
            <div className="bg-white p-5 rounded-2xl border border-zinc-200 shadow-sm">
              <div className="flex items-center gap-3 mb-4">
                <div className="p-2 bg-indigo-50 rounded-lg">
                  <Mail className="w-4 h-4 text-indigo-600" />
                </div>
                <h4 className="text-xs font-black text-zinc-400 uppercase tracking-widest">Contatos</h4>
              </div>
              <div className="space-y-3">
                <div className="flex items-center gap-3 text-sm">
                  <Mail className="w-4 h-4 text-zinc-400" />
                  <span className="text-zinc-900 font-medium break-all">{entity.email || 'Não informado'}</span>
                </div>
                <div className="flex items-center gap-3 text-sm">
                  <Phone className="w-4 h-4 text-zinc-400" />
                  <span className="text-zinc-900 font-medium">{entity.telefone || 'Não informado'}</span>
                </div>
              </div>
            </div>

            {/* Localização */}
            <div className="bg-white p-5 rounded-2xl border border-zinc-200 shadow-sm md:col-span-2">
              <div className="flex items-center gap-3 mb-4">
                <div className="p-2 bg-emerald-50 rounded-lg">
                  <MapPin className="w-4 h-4 text-emerald-600" />
                </div>
                <h4 className="text-xs font-black text-zinc-400 uppercase tracking-widest">Localização Completa</h4>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <div className="text-[10px] text-zinc-400 font-bold uppercase tracking-widest mb-1">Endereço</div>
                  <div className="text-sm font-medium text-zinc-900">{entity.endereco || 'Não informado'}</div>
                </div>
                <div>
                  <div className="text-[10px] text-zinc-400 font-bold uppercase tracking-widest mb-1">Cidade / Polo</div>
                  <div className="text-sm font-medium text-zinc-900">{entity.cidade} <span className="text-zinc-400">({entity.polo})</span></div>
                </div>
                <div>
                  <div className="text-[10px] text-zinc-400 font-bold uppercase tracking-widest mb-1">Macrorregião</div>
                  <div className="text-sm font-medium text-zinc-900">{entity.macrorregiao}</div>
                </div>
              </div>
            </div>

            {/* Observações */}
            <div className="bg-white p-5 rounded-2xl border border-zinc-200 shadow-sm md:col-span-2">
              <div className="flex items-center gap-3 mb-4">
                <div className="p-2 bg-rose-50 rounded-lg">
                  <Info className="w-4 h-4 text-rose-600" />
                </div>
                <h4 className="text-xs font-black text-zinc-400 uppercase tracking-widest">Observações & Status</h4>
              </div>
              <div className="space-y-4">
                <div className="flex items-center gap-3">
                  <span className="text-sm font-medium text-zinc-600">Confiabilidade:</span>
                  <Badge status={entity.statusConfiabilidade} />
                </div>
                {entity.cursoAtivo && (
                  <div className="flex items-center gap-3">
                    <span className="text-sm font-medium text-zinc-600">Curso Ativo:</span>
                    <span className="text-sm font-bold text-zinc-900">{entity.cursoAtivo}</span>
                  </div>
                )}
                <div className="p-4 bg-zinc-50 rounded-xl border border-zinc-100">
                  <p className="text-sm text-zinc-700 leading-relaxed italic">
                    "{entity.observacoes || 'Nenhuma observação registrada.'}"
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="p-4 border-t border-zinc-100 bg-white flex justify-between items-center">
          <a 
            href={entity.urlVerificacao} 
            target="_blank" 
            rel="noopener noreferrer"
            className="flex items-center gap-2 px-4 py-2 text-sm font-bold text-zinc-600 hover:text-zinc-900 hover:bg-zinc-100 rounded-xl transition-colors"
          >
            <ExternalLink className="w-4 h-4" />
            Acessar Fonte Original
          </a>
          <button 
            onClick={onClose}
            className="px-6 py-2.5 text-sm font-bold bg-zinc-900 text-white rounded-xl hover:bg-zinc-800 transition-all shadow-lg shadow-zinc-900/10"
          >
            Fechar Detalhes
          </button>
        </div>
      </motion.div>
    </div>
  );
};

const Summary = () => {
  const inconsistencies = masterData.filter(d => d.statusConfiabilidade !== 'alto').length;
  const highConfidence = masterData.filter(d => d.statusConfiabilidade === 'alto').length;
  
  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
      <motion.div 
        whileHover={{ y: -4 }}
        className="bg-white p-8 rounded-3xl border border-zinc-200 shadow-sm relative overflow-hidden group"
      >
        <div className="absolute top-0 right-0 p-6 opacity-5 group-hover:opacity-10 transition-opacity">
          <ShieldCheck className="w-20 h-20 text-emerald-600" />
        </div>
        <div className="flex items-center justify-between mb-6">
          <div className="p-3 bg-emerald-50 rounded-2xl">
            <ShieldCheck className="w-6 h-6 text-emerald-600" />
          </div>
          <span className="text-[10px] font-black text-emerald-600 bg-emerald-50 px-3 py-1.5 rounded-full uppercase tracking-widest border border-emerald-100">Verificado</span>
        </div>
        <h3 className="text-4xl font-black text-zinc-900 tracking-tighter">{highConfidence}</h3>
        <p className="text-xs text-zinc-400 font-bold uppercase tracking-widest mt-2">Alta Confiabilidade</p>
      </motion.div>
      
      <motion.div 
        whileHover={{ y: -4 }}
        className="bg-white p-8 rounded-3xl border border-zinc-200 shadow-sm relative overflow-hidden group"
      >
        <div className="absolute top-0 right-0 p-6 opacity-5 group-hover:opacity-10 transition-opacity">
          <AlertTriangle className="w-20 h-20 text-amber-600" />
        </div>
        <div className="flex items-center justify-between mb-6">
          <div className="p-3 bg-amber-50 rounded-2xl">
            <AlertTriangle className="w-6 h-6 text-amber-600" />
          </div>
          <span className="text-[10px] font-black text-amber-600 bg-amber-50 px-3 py-1.5 rounded-full uppercase tracking-widest border border-amber-100">Auditoria</span>
        </div>
        <h3 className="text-4xl font-black text-zinc-900 tracking-tighter">{inconsistencies}</h3>
        <p className="text-xs text-zinc-400 font-bold uppercase tracking-widest mt-2">Inconsistências</p>
      </motion.div>

      <motion.div 
        whileHover={{ y: -4 }}
        className="bg-white p-8 rounded-3xl border border-zinc-200 shadow-sm relative overflow-hidden group"
      >
        <div className="absolute top-0 right-0 p-6 opacity-5 group-hover:opacity-10 transition-opacity">
          <Users className="w-20 h-20 text-indigo-600" />
        </div>
        <div className="flex items-center justify-between mb-6">
          <div className="p-3 bg-indigo-50 rounded-2xl">
            <Users className="w-6 h-6 text-indigo-600" />
          </div>
          <span className="text-[10px] font-black text-indigo-600 bg-indigo-50 px-3 py-1.5 rounded-full uppercase tracking-widest border border-indigo-100">Total</span>
        </div>
        <h3 className="text-4xl font-black text-zinc-900 tracking-tighter">{masterData.length}</h3>
        <p className="text-xs text-zinc-400 font-bold uppercase tracking-widest mt-2">Entidades Mapeadas</p>
      </motion.div>
    </div>
  );
};

type SortConfig = {
  key: keyof Entity | null;
  direction: 'asc' | 'desc';
};

const GroupedTable = ({ data, type, onViewOnMap }: { data: Entity[], type: 'OAB' | 'Faculdade', onViewOnMap: (id: string) => void }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedContact, setSelectedContact] = useState<Entity | null>(null);
  const [selectedDetails, setSelectedDetails] = useState<Entity | null>(null);
  const [sortConfig, setSortConfig] = useState<SortConfig>({ key: null, direction: 'asc' });
  
  const handleSort = (key: keyof Entity) => {
    let direction: 'asc' | 'desc' = 'asc';
    if (sortConfig.key === key && sortConfig.direction === 'asc') {
      direction = 'desc';
    }
    setSortConfig({ key, direction });
  };

  const sortedData = React.useMemo(() => {
    let sortableData = [...data];
    if (sortConfig.key !== null) {
      sortableData.sort((a, b) => {
        const aValue = a[sortConfig.key as keyof Entity] || '';
        const bValue = b[sortConfig.key as keyof Entity] || '';
        if (aValue < bValue) {
          return sortConfig.direction === 'asc' ? -1 : 1;
        }
        if (aValue > bValue) {
          return sortConfig.direction === 'asc' ? 1 : -1;
        }
        return 0;
      });
    }
    return sortableData;
  }, [data, sortConfig]);

  const filteredData = sortedData.filter(item => 
    item.tipo === type &&
    (item.instituicao.toLowerCase().includes(searchTerm.toLowerCase()) ||
    item.cidade.toLowerCase().includes(searchTerm.toLowerCase()) ||
    item.macrorregiao.toLowerCase().includes(searchTerm.toLowerCase()))
  );

  const groupedData = filteredData.reduce((acc, item) => {
    if (!acc[item.macrorregiao]) acc[item.macrorregiao] = [];
    acc[item.macrorregiao].push(item);
    return acc;
  }, {} as Record<string, Entity[]>);

  const handleExportCSV = () => {
    const headers = [
      'ID', 'Macrorregião', 'Polo', 'Cidade', 'Tipo', 'Instituição', 
      'Curso Ativo', 'Representante', 'Cargo', 'Email', 'Telefone', 
      'Endereço', 'Site', 'URL Verificação', 'Status Confiabilidade', 
      'Observações', 'Prioridade'
    ];

    const csvContent = [
      headers.join(','),
      ...filteredData.map(item => [
        `"${item.id}"`,
        `"${item.macrorregiao}"`,
        `"${item.polo}"`,
        `"${item.cidade}"`,
        `"${item.tipo}"`,
        `"${item.instituicao}"`,
        `"${item.cursoAtivo || ''}"`,
        `"${item.representante}"`,
        `"${item.cargo}"`,
        `"${item.email}"`,
        `"${item.telefone}"`,
        `"${item.endereco}"`,
        `"${item.site}"`,
        `"${item.urlVerificacao}"`,
        `"${item.statusConfiabilidade}"`,
        `"${item.observacoes}"`,
        `"${item.prioridade}"`
      ].join(','))
    ].join('\n');

    const blob = new Blob([new Uint8Array([0xEF, 0xBB, 0xBF]), csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    link.setAttribute('href', url);
    link.setAttribute('download', `base_mestra_${type.toLowerCase()}_sc.csv`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="space-y-8">
      <div className="bg-white rounded-3xl border border-zinc-200 shadow-sm overflow-hidden">
        <div className="p-6 border-b border-zinc-100 flex flex-col sm:flex-row sm:items-center justify-between gap-6 bg-zinc-50/30">
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-400" />
            <input 
              type="text" 
              placeholder="Buscar por instituição, cidade ou região..."
              className="w-full pl-12 pr-6 py-3 bg-white border border-zinc-200 rounded-2xl text-sm focus:outline-none focus:ring-4 focus:ring-zinc-900/5 transition-all shadow-sm"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          <div className="flex items-center gap-3">
            <button className="flex items-center gap-2 px-6 py-3 bg-white border border-zinc-200 text-zinc-700 rounded-2xl text-[10px] font-black uppercase tracking-widest hover:bg-zinc-50 transition-all shadow-sm">
              <Filter className="w-4 h-4" />
              Filtros
            </button>
            <button 
              onClick={handleExportCSV}
              className="flex items-center gap-2 px-6 py-3 bg-zinc-900 text-white rounded-2xl text-[10px] font-black uppercase tracking-widest hover:bg-zinc-800 transition-all shadow-lg shadow-zinc-900/10"
            >
              <Download className="w-4 h-4" />
              Exportar
            </button>
          </div>
        </div>
        
        <div className="overflow-x-auto p-6 space-y-8">
          {Object.entries(groupedData).sort().map(([regiao, items]) => (
            <div key={regiao} className="border border-zinc-200 rounded-2xl overflow-hidden">
              <div className="bg-zinc-100 px-6 py-3 border-b border-zinc-200">
                <h4 className="text-xs font-black text-zinc-600 uppercase tracking-[0.2em] flex items-center gap-2">
                  <MapPin className="w-4 h-4" />
                  Macrorregião: {regiao}
                </h4>
              </div>
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-zinc-50/50 border-b border-zinc-100">
                    <th 
                      className="px-6 py-4 text-[10px] font-black text-zinc-400 uppercase tracking-[0.2em] cursor-pointer hover:bg-zinc-100 transition-colors"
                      onClick={() => handleSort('cidade')}
                    >
                      <div className="flex items-center gap-2">
                        Localização
                        {sortConfig.key === 'cidade' ? (sortConfig.direction === 'asc' ? <ArrowUp className="w-3 h-3" /> : <ArrowDown className="w-3 h-3" />) : <ArrowUpDown className="w-3 h-3 opacity-50" />}
                      </div>
                    </th>
                    <th 
                      className="px-6 py-4 text-[10px] font-black text-zinc-400 uppercase tracking-[0.2em] cursor-pointer hover:bg-zinc-100 transition-colors"
                      onClick={() => handleSort('instituicao')}
                    >
                      <div className="flex items-center gap-2">
                        Instituição
                        {sortConfig.key === 'instituicao' ? (sortConfig.direction === 'asc' ? <ArrowUp className="w-3 h-3" /> : <ArrowDown className="w-3 h-3" />) : <ArrowUpDown className="w-3 h-3 opacity-50" />}
                      </div>
                    </th>
                    <th 
                      className="px-6 py-4 text-[10px] font-black text-zinc-400 uppercase tracking-[0.2em] cursor-pointer hover:bg-zinc-100 transition-colors"
                      onClick={() => handleSort('representante')}
                    >
                      <div className="flex items-center gap-2">
                        Responsável
                        {sortConfig.key === 'representante' ? (sortConfig.direction === 'asc' ? <ArrowUp className="w-3 h-3" /> : <ArrowDown className="w-3 h-3" />) : <ArrowUpDown className="w-3 h-3 opacity-50" />}
                      </div>
                    </th>
                    <th 
                      className="px-6 py-4 text-[10px] font-black text-zinc-400 uppercase tracking-[0.2em] cursor-pointer hover:bg-zinc-100 transition-colors"
                      onClick={() => handleSort('email')}
                    >
                      <div className="flex items-center gap-2">
                        Contatos
                        {sortConfig.key === 'email' ? (sortConfig.direction === 'asc' ? <ArrowUp className="w-3 h-3" /> : <ArrowDown className="w-3 h-3" />) : <ArrowUpDown className="w-3 h-3 opacity-50" />}
                      </div>
                    </th>
                    <th 
                      className="px-6 py-4 text-[10px] font-black text-zinc-400 uppercase tracking-[0.2em] cursor-pointer hover:bg-zinc-100 transition-colors"
                      onClick={() => handleSort('statusConfiabilidade')}
                    >
                      <div className="flex items-center gap-2">
                        Status
                        {sortConfig.key === 'statusConfiabilidade' ? (sortConfig.direction === 'asc' ? <ArrowUp className="w-3 h-3" /> : <ArrowDown className="w-3 h-3" />) : <ArrowUpDown className="w-3 h-3 opacity-50" />}
                      </div>
                    </th>
                    <th className="px-6 py-4 text-right text-[10px] font-black text-zinc-400 uppercase tracking-[0.2em]">Ações</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-100">
                  {items.map((item) => (
                    <tr key={item.id} className="hover:bg-zinc-50/50 transition-colors group">
                      <td className="px-6 py-5">
                        <div className="text-sm font-black text-zinc-900 mb-1">{item.cidade}</div>
                        <div className="text-[10px] text-zinc-400 font-black uppercase tracking-widest">{item.polo}</div>
                      </td>
                      <td className="px-6 py-5">
                        <div className="flex items-center gap-4">
                          <div className={`w-1.5 h-10 rounded-full ${item.tipo === 'OAB' ? 'bg-indigo-500 shadow-lg shadow-indigo-500/20' : 'bg-emerald-500 shadow-lg shadow-emerald-500/20'}`} />
                          <div>
                            <div className="text-sm font-black text-zinc-900 mb-1">{item.instituicao}</div>
                            <div className="text-[10px] text-zinc-400 font-black uppercase tracking-widest">{item.tipo}</div>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-5">
                        <div className="text-sm font-bold text-zinc-900 mb-1">{item.representante || 'N/A'}</div>
                        <div className="text-[10px] text-zinc-400 font-black uppercase tracking-widest italic">{item.cargo || 'N/A'}</div>
                      </td>
                      <td className="px-6 py-5">
                        <div className="text-xs text-zinc-600 mb-1 flex items-center gap-2">
                          <button 
                            onClick={() => setSelectedContact(item)}
                            className="p-1.5 hover:bg-indigo-50 hover:text-indigo-600 rounded-lg transition-colors group/btn"
                            title="Ver detalhes do contato"
                          >
                            <Mail className="w-3 h-3 text-zinc-400 group-hover/btn:text-indigo-600" />
                          </button>
                          <span className="truncate max-w-[150px]" title={item.email}>{item.email || '-'}</span>
                        </div>
                        <div className="text-xs text-zinc-600 flex items-center gap-2">
                          <button 
                            onClick={() => setSelectedContact(item)}
                            className="p-1.5 hover:bg-emerald-50 hover:text-emerald-600 rounded-lg transition-colors group/btn"
                            title="Ver detalhes do contato"
                          >
                            <Phone className="w-3 h-3 text-zinc-400 group-hover/btn:text-emerald-600" />
                          </button>
                          <span>{item.telefone || '-'}</span>
                        </div>
                      </td>
                      <td className="px-6 py-5">
                        <Badge status={item.statusConfiabilidade} />
                      </td>
                      <td className="px-6 py-5 text-right">
                        <div className="flex items-center justify-end gap-2">
                          <button 
                            onClick={() => onViewOnMap(item.id)}
                            className="p-3 text-zinc-400 hover:text-amber-600 hover:bg-amber-50 rounded-xl transition-all shadow-sm hover:shadow-md"
                            title="Ver no Mapa"
                          >
                            <MapPin className="w-4 h-4" />
                          </button>
                          <button 
                            onClick={() => setSelectedDetails(item)}
                            className="p-3 text-zinc-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-xl transition-all shadow-sm hover:shadow-md"
                            title="Visualizar Detalhes"
                          >
                            <Eye className="w-4 h-4" />
                          </button>
                          <a 
                            href={item.urlVerificacao} 
                            target="_blank" 
                            rel="noopener noreferrer"
                            className="p-3 text-zinc-400 hover:text-zinc-900 hover:bg-zinc-100 rounded-xl transition-all shadow-sm hover:shadow-md"
                            title="Fonte Original"
                          >
                            <ExternalLink className="w-4 h-4" />
                          </a>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ))}
        </div>
      </div>
      <ContactModal entity={selectedContact} onClose={() => setSelectedContact(null)} />
      <DetailsModal entity={selectedDetails} onClose={() => setSelectedDetails(null)} />
    </div>
  );
};

const ActionPlan = () => {
  const steps = [
    {
      title: "Validação Final",
      desc: "Realizar chamadas de verificação para os contatos marcados como 'não confirmado' ou com confiabilidade média/baixa.",
      icon: <CheckCircle2 className="w-6 h-6 text-emerald-600" />
    },
    {
      title: "Padronização",
      desc: "Unificar os cargos e nomes de instituições para importação em sistemas de CRM (ex: Salesforce, Hubspot).",
      icon: <LayoutDashboard className="w-6 h-6 text-indigo-600" />
    },
    {
      title: "Abordagem por Macrorregião",
      desc: "Iniciar prospecção pela Macrorregião Sul e Norte/Nordeste, que apresentam maior densidade de cursos e subseções.",
      icon: <Users className="w-6 h-6 text-amber-600" />
    },
    {
      title: "Monitoramento",
      desc: "Implementar planilha de follow-up com campos de 'Data do Contato', 'Resposta' e 'Próximo Passo'.",
      icon: <Clock className="w-6 h-6 text-zinc-600" />
    }
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
      {steps.map((step, i) => (
        <motion.div 
          key={i} 
          whileHover={{ scale: 1.02 }}
          className="bg-white p-10 rounded-3xl border border-zinc-200 shadow-sm hover:shadow-xl transition-all"
        >
          <div className="flex items-center gap-5 mb-8">
            <div className="p-4 bg-zinc-50 rounded-2xl border border-zinc-100 shadow-sm">
              {step.icon}
            </div>
            <h4 className="text-xl font-black text-zinc-900 tracking-tight">{step.title}</h4>
          </div>
          <p className="text-sm text-zinc-500 leading-relaxed font-bold">
            {step.desc}
          </p>
        </motion.div>
      ))}
      <div className="md:col-span-2 bg-zinc-900 text-white p-10 rounded-3xl relative overflow-hidden shadow-2xl">
        <div className="absolute top-0 right-0 p-10 opacity-5">
          <ShieldCheck className="w-48 h-48" />
        </div>
        <h4 className="text-2xl font-black mb-8 flex items-center gap-4">
          <ShieldCheck className="w-8 h-8 text-amber-400" />
          Recomendações de CRM & Operação
        </h4>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-10">
          <div className="space-y-3">
            <div className="text-[10px] text-zinc-500 font-black uppercase tracking-[0.2em]">Campo Crítico</div>
            <div className="text-base font-black">Status de Lead</div>
            <p className="text-[10px] text-zinc-400 leading-relaxed font-bold">Mapear jornada desde a auditoria até o contato final.</p>
          </div>
          <div className="space-y-3">
            <div className="text-[10px] text-zinc-500 font-black uppercase tracking-[0.2em]">Campo Crítico</div>
            <div className="text-base font-black">Tipo de Entidade</div>
            <p className="text-[10px] text-zinc-400 leading-relaxed font-bold">Distinguir abordagem acadêmica de institucional.</p>
          </div>
          <div className="space-y-3">
            <div className="text-[10px] text-zinc-500 font-black uppercase tracking-[0.2em]">Campo Crítico</div>
            <div className="text-base font-black">Última Auditoria</div>
            <p className="text-[10px] text-zinc-400 leading-relaxed font-bold">Data da última verificação via Auditor IA.</p>
          </div>
          <div className="space-y-3">
            <div className="text-[10px] text-zinc-500 font-black uppercase tracking-[0.2em]">Campo Crítico</div>
            <div className="text-base font-black">Poder Decisório</div>
            <p className="text-[10px] text-zinc-400 leading-relaxed font-bold">Identificar se o contato é o representante final.</p>
          </div>
        </div>
      </div>
    </div>
  );
};

const RegionFilter = ({ 
  selectedRegions, 
  onToggleRegion, 
  regions 
}: { 
  selectedRegions: string[], 
  onToggleRegion: (region: string) => void,
  regions: string[]
}) => {
  return (
    <div className="mb-8">
      <div className="flex items-center gap-3 mb-4">
        <Filter className="w-4 h-4 text-zinc-400" />
        <h3 className="text-[10px] font-black text-zinc-400 uppercase tracking-widest">Filtrar por Macrorregião</h3>
      </div>
      <div className="flex flex-wrap gap-2">
        <button
          onClick={() => regions.forEach(r => { if (!selectedRegions.includes(r)) onToggleRegion(r) })}
          className={`px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest border transition-all ${
            selectedRegions.length === regions.length 
              ? 'bg-zinc-900 text-white border-zinc-900 shadow-lg' 
              : 'bg-white text-zinc-400 border-zinc-200 hover:border-zinc-300'
          }`}
        >
          Todas
        </button>
        <button
          onClick={() => regions.forEach(r => { if (selectedRegions.includes(r)) onToggleRegion(r) })}
          className="px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest border bg-white text-zinc-400 border-zinc-200 hover:border-zinc-300 transition-all"
        >
          Nenhuma
        </button>
        <div className="w-px h-8 bg-zinc-200 mx-2" />
        {regions.map(region => (
          <button
            key={region}
            onClick={() => onToggleRegion(region)}
            className={`px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest border transition-all ${
              selectedRegions.includes(region)
                ? 'bg-indigo-50 text-indigo-700 border-indigo-200 shadow-sm'
                : 'bg-white text-zinc-400 border-zinc-200 hover:border-zinc-300'
            }`}
          >
            {region}
          </button>
        ))}
      </div>
    </div>
  );
};

const MapController = ({ selectedEntityId, data }: { selectedEntityId: string | null, data: Entity[] }) => {
  const map = useMap();
  
  useEffect(() => {
    if (selectedEntityId) {
      const entity = data.find(d => d.id === selectedEntityId);
      if (entity && entity.lat && entity.lng) {
        map.flyTo([entity.lat, entity.lng], 14, { duration: 1.5 });
      }
    }
  }, [selectedEntityId, data, map]);
  
  return null;
};

const MapView = ({ data, selectedEntityId }: { data: Entity[], selectedEntityId: string | null }) => {
  const mapCenter: [number, number] = [-27.2743, -50.4928]; // Center of SC
  
  const createIcon = (entity: Entity, isSelected: boolean) => {
    const isOAB = entity.tipo === 'OAB';
    const bgColor = isOAB ? 'bg-indigo-600' : 'bg-emerald-600';
    const ringColor = isOAB ? 'ring-indigo-600/30' : 'ring-emerald-600/30';
    const scale = isSelected ? 'scale-150 z-[100]' : 'scale-100 z-10';
    
    // Show label for faculties
    const labelHtml = isOAB ? '' : `<div class="absolute left-6 top-1/2 -translate-y-1/2 whitespace-nowrap bg-white/90 backdrop-blur-sm px-2 py-1 rounded shadow-sm text-[10px] font-bold text-zinc-800 border border-zinc-200 pointer-events-none">${entity.instituicao}</div>`;

    return L.divIcon({
      className: 'custom-div-icon',
      html: `
        <div class="relative ${scale} transition-transform duration-300">
          <div class="w-4 h-4 ${bgColor} rounded-full border-2 border-white shadow-md ring-4 ${ringColor}"></div>
          ${labelHtml}
        </div>
      `,
      iconSize: [16, 16],
      iconAnchor: [8, 8],
    });
  };

  return (
    <div className="bg-white rounded-3xl border border-zinc-200 shadow-sm overflow-hidden h-[600px] relative z-0">
      <MapContainer center={mapCenter} zoom={7} style={{ height: '100%', width: '100%' }}>
        <MapController selectedEntityId={selectedEntityId} data={data} />
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        {data.filter(d => d.lat && d.lng).map(item => (
          <Marker 
            key={item.id} 
            position={[item.lat!, item.lng!]}
            icon={createIcon(item, item.id === selectedEntityId)}
          >
            <Popup>
              <div className="p-1">
                <div className="font-bold text-sm mb-1">{item.instituicao}</div>
                <div className="text-xs text-gray-600 mb-2">{item.cidade} - {item.macrorregiao}</div>
                <div className="text-xs">
                  <span className="font-semibold">Rep:</span> {item.representante || 'N/A'}
                </div>
                <div className="text-xs">
                  <span className="font-semibold">Tipo:</span> {item.tipo}
                </div>
              </div>
            </Popup>
          </Marker>
        ))}
      </MapContainer>
    </div>
  );
};

// --- Main App ---

export default function App() {
  const [activeTab, setActiveTab] = useState<'oab' | 'faculdades' | 'plan' | 'map'>('oab');
  const [selectedEntityId, setSelectedEntityId] = useState<string | null>(null);

  const handleViewOnMap = (id: string) => {
    setSelectedEntityId(id);
    setActiveTab('map');
  };

  // Filter Logic
  const allRegions = Array.from(new Set(masterData.map(d => d.macrorregiao))).sort();
  const [selectedRegions, setSelectedRegions] = useState<string[]>(allRegions);

  const toggleRegion = (region: string) => {
    setSelectedRegions(prev => 
      prev.includes(region) 
        ? prev.filter(r => r !== region) 
        : [...prev, region]
    );
  };

  const filteredMasterData = masterData.filter(d => selectedRegions.includes(d.macrorregiao));

  return (
    <div className="min-h-screen bg-zinc-50 font-sans text-zinc-900 flex">
      {/* Sidebar - Desktop */}
      <aside className="fixed left-0 top-0 bottom-0 w-72 bg-white border-r border-zinc-200 hidden lg:flex flex-col z-40 shadow-sm">
        <div className="p-10 border-b border-zinc-100">
          <div className="flex items-center gap-4 mb-3">
            <div className="w-12 h-12 bg-zinc-900 rounded-2xl flex items-center justify-center shadow-2xl shadow-zinc-900/40">
              <ShieldCheck className="w-7 h-7 text-white" />
            </div>
            <h1 className="font-black text-2xl tracking-tighter">SC Auditor</h1>
          </div>
          <p className="text-[10px] text-zinc-400 uppercase font-black tracking-[0.3em]">Inteligência Institucional</p>
        </div>
        
        <nav className="flex-1 p-8 space-y-3">
          <button 
            onClick={() => setActiveTab('oab')}
            className={`w-full flex items-center gap-5 px-5 py-4 rounded-2xl text-sm font-black transition-all ${
              activeTab === 'oab' ? 'bg-zinc-900 text-white shadow-2xl shadow-zinc-900/20' : 'text-zinc-400 hover:bg-zinc-50 hover:text-zinc-900'
            }`}
          >
            <ShieldCheck className="w-5 h-5" />
            Subseções OAB
          </button>
          <button 
            onClick={() => setActiveTab('faculdades')}
            className={`w-full flex items-center gap-5 px-5 py-4 rounded-2xl text-sm font-black transition-all ${
              activeTab === 'faculdades' ? 'bg-zinc-900 text-white shadow-2xl shadow-zinc-900/20' : 'text-zinc-400 hover:bg-zinc-50 hover:text-zinc-900'
            }`}
          >
            <Users className="w-5 h-5" />
            Faculdades de Direito
          </button>
          <button 
            onClick={() => setActiveTab('plan')}
            className={`w-full flex items-center gap-5 px-5 py-4 rounded-2xl text-sm font-black transition-all ${
              activeTab === 'plan' ? 'bg-zinc-900 text-white shadow-2xl shadow-zinc-900/20' : 'text-zinc-400 hover:bg-zinc-50 hover:text-zinc-900'
            }`}
          >
            <FileText className="w-5 h-5" />
            Plano de Ação
          </button>
          <button 
            onClick={() => setActiveTab('map')}
            className={`w-full flex items-center gap-5 px-5 py-4 rounded-2xl text-sm font-black transition-all ${
              activeTab === 'map' ? 'bg-zinc-900 text-white shadow-2xl shadow-zinc-900/20' : 'text-zinc-400 hover:bg-zinc-50 hover:text-zinc-900'
            }`}
          >
            <MapIcon className="w-5 h-5" />
            Mapa
          </button>
        </nav>
      </aside>

      {/* Main Content */}
      <main className="flex-1 lg:ml-72 p-6 md:p-10 lg:p-16 max-w-7xl mx-auto w-full">
        {/* Header */}
        <header className="mb-16">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-8">
            <div>
              <div className="flex items-center gap-3 mb-6">
                <span className="text-[10px] font-black text-zinc-400 uppercase tracking-widest bg-zinc-100 px-3 py-1.5 rounded-full">Dashboard v2.5</span>
              </div>
              <h2 className="text-5xl font-black tracking-tighter text-zinc-900 mb-4 serif italic">
                {activeTab === 'oab' && 'Subseções da OAB'}
                {activeTab === 'faculdades' && 'Faculdades de Direito'}
                {activeTab === 'plan' && 'Plano de Ação'}
                {activeTab === 'map' && 'Mapa de Entidades'}
              </h2>
              <p className="text-base text-zinc-500 max-w-2xl font-bold leading-relaxed">
                {activeTab === 'oab' && 'Mapeamento consolidado de subseções da OAB em Santa Catarina, agrupadas por macrorregião.'}
                {activeTab === 'faculdades' && 'Mapeamento consolidado de cursos de Direito em Santa Catarina, agrupados por macrorregião.'}
                {activeTab === 'plan' && 'Etapas estratégicas para validação, padronização e abordagem institucional da base de dados.'}
                {activeTab === 'map' && 'Visualização geográfica das subseções e faculdades no estado de Santa Catarina.'}
              </p>
            </div>
            <div className="flex items-center gap-6">
              <div className="text-right hidden md:block">
                <div className="text-[10px] font-black text-zinc-300 uppercase mb-2 tracking-[0.3em]">Última Auditoria</div>
                <div className="text-sm font-black text-zinc-900">26 FEV 2026, 09:01</div>
              </div>
            </div>
          </div>
        </header>

        {/* Summary Cards */}
        <Summary />

        {/* Region Filter */}
        <RegionFilter 
          regions={allRegions} 
          selectedRegions={selectedRegions} 
          onToggleRegion={toggleRegion} 
        />

        {/* Tabs - Mobile */}
        <div className="flex lg:hidden overflow-x-auto gap-3 mb-10 pb-2 no-scrollbar">
          <button 
            onClick={() => setActiveTab('oab')}
            className={`px-8 py-4 rounded-2xl text-[10px] font-black uppercase tracking-widest whitespace-nowrap border transition-all ${
              activeTab === 'oab' ? 'bg-zinc-900 text-white border-zinc-900 shadow-2xl' : 'bg-white text-zinc-400 border-zinc-200'
            }`}
          >
            Subseções OAB
          </button>
          <button 
            onClick={() => setActiveTab('faculdades')}
            className={`px-8 py-4 rounded-2xl text-[10px] font-black uppercase tracking-widest whitespace-nowrap border transition-all ${
              activeTab === 'faculdades' ? 'bg-zinc-900 text-white border-zinc-900 shadow-2xl' : 'bg-white text-zinc-400 border-zinc-200'
            }`}
          >
            Faculdades
          </button>
          <button 
            onClick={() => setActiveTab('plan')}
            className={`px-8 py-4 rounded-2xl text-[10px] font-black uppercase tracking-widest whitespace-nowrap border transition-all ${
              activeTab === 'plan' ? 'bg-zinc-900 text-white border-zinc-900 shadow-2xl' : 'bg-white text-zinc-400 border-zinc-200'
            }`}
          >
            Plano de Ação
          </button>
          <button 
            onClick={() => setActiveTab('map')}
            className={`px-8 py-4 rounded-2xl text-[10px] font-black uppercase tracking-widest whitespace-nowrap border transition-all ${
              activeTab === 'map' ? 'bg-zinc-900 text-white border-zinc-900 shadow-2xl' : 'bg-white text-zinc-400 border-zinc-200'
            }`}
          >
            Mapa
          </button>
        </div>

        {/* Content Area */}
        <AnimatePresence mode="wait">
          <motion.div
            key={activeTab}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.2 }}
          >
            {activeTab === 'oab' && <GroupedTable data={filteredMasterData} type="OAB" onViewOnMap={handleViewOnMap} />}
            {activeTab === 'faculdades' && <GroupedTable data={filteredMasterData} type="Faculdade" onViewOnMap={handleViewOnMap} />}
            {activeTab === 'plan' && <ActionPlan />}
            {activeTab === 'map' && <MapView data={filteredMasterData} selectedEntityId={selectedEntityId} />}
          </motion.div>
        </AnimatePresence>

        <footer className="mt-20 pt-16 border-t border-zinc-200 flex flex-col md:flex-row items-center justify-between gap-8">
          <div className="flex items-center gap-4">
            <div className="w-8 h-8 bg-zinc-900 rounded-lg flex items-center justify-center shadow-xl">
              <ShieldCheck className="w-5 h-5 text-white" />
            </div>
            <span className="text-[10px] font-black text-zinc-400 uppercase tracking-[0.3em]">SC Institucional Auditor v2.5</span>
          </div>
          <p className="text-[10px] font-black text-zinc-300 uppercase tracking-[0.4em]">
            © 2026 • Auditoria de Dados Educacionais e Profissionais
          </p>
        </footer>
      </main>
    </div>
  );
}
