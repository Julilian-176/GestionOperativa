import React, { useState, useEffect } from 'react';
import * as Lucide from 'lucide-react';

const DEFAULT_TEMPLATE = {
    id: "template_movil_21",
    name: "MOVIL: 21 (Ejemplo)",
    categories: [
        { name: "EQUIPAMIENTO", items: ["Radio YAESU FT-2800M", "Linterna"] },
        { name: "HERRAMIENTAS", items: ["Destornillador", "Pinza", "Tijera"] }
    ]
};

const Button = ({ children, onClick, variant = 'primary', className = '', type = 'button', disabled = false }) => {
    const baseStyle = "px-4 py-2 rounded-lg font-medium transition-colors flex items-center justify-center gap-2";
    const variants = {
        primary: "bg-blue-600 text-white hover:bg-blue-700 disabled:bg-blue-300",
        secondary: "bg-slate-200 text-slate-800 hover:bg-slate-300 disabled:bg-slate-100",
        success: "bg-green-600 text-white hover:bg-green-700 disabled:bg-green-300",
        danger: "bg-red-600 text-white hover:bg-red-700 disabled:bg-red-300",
        outline: "border-2 border-slate-300 text-slate-700 hover:border-slate-400",
    };
    return (
        <button type={type} onClick={onClick} disabled={disabled} className={`${baseStyle} ${variants[variant]} ${className}`}>
            {children}
        </button>
    );
};

const Card = ({ children, className = '' }) => (
    <div className={`bg-white rounded-xl shadow-md border border-slate-100 overflow-hidden ${className}`}>
        {children}
    </div>
);

const OperatorView = ({ templates, onSubmit, onBack }) => {
    const [selectedTemplateId, setSelectedTemplateId] = useState('');
    const [operatorName, setOperatorName] = useState('');
    const [formData, setFormData] = useState({});
    const [observations, setObservations] = useState({});
    const [isSubmitting, setIsSubmitting] = useState(false);

    const activeTemplate = templates.find(t => t.id === selectedTemplateId);

    const handleToggle = (categoryName, itemName, value) => {
        setFormData(prev => ({ ...prev, [`${categoryName}::${itemName}`]: value }));
    };

    const handleObservation = (categoryName, itemName, value) => {
        setObservations(prev => ({ ...prev, [`${categoryName}::${itemName}`]: value }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setIsSubmitting(true);
        const results = [];
        activeTemplate.categories.forEach(cat => {
            cat.items.forEach(item => {
                results.push({ 
                    category: cat.name, 
                    item, 
                    status: formData[`${cat.name}::${item}`] || 'NO REVISADO', 
                    observation: observations[`${cat.name}::${item}`] || '' 
                });
            });
        });

        const submission = { 
            templateId: activeTemplate.id, 
            templateName: activeTemplate.name,
            operatorName, 
            date: new Date().toISOString(), 
            results 
        };
        await onSubmit(submission);
        setIsSubmitting(false);
        setSelectedTemplateId('');
        setOperatorName('');
        setFormData({});
        setObservations({});
    };

    if (!selectedTemplateId) {
        return (
            <div className="p-4 max-w-md mx-auto h-full flex flex-col pt-12">
                <button onClick={onBack} className="mb-6 flex items-center text-slate-500 hover:text-slate-800 transition-colors">
                    <Lucide.ArrowLeft size={20} className="mr-2" /> Volver al inicio
                </button>
                <h2 className="text-2xl font-bold text-slate-800 text-center mb-8">Nuevo Check List</h2>
                <div className="space-y-3">
                    {templates.map(t => (
                        <Card key={t.id}>
                            <button className="w-full text-left p-5 flex items-center justify-between hover:bg-slate-50 transition-colors" onClick={() => setSelectedTemplateId(t.id)}>
                                <span className="font-semibold text-lg text-slate-700">{t.name}</span>
                                <Lucide.ChevronRight className="text-slate-400" />
                            </button>
                        </Card>
                    ))}
                </div>
            </div>
        );
    }
    
    return (
        <div className="bg-slate-50 min-h-screen pb-24">
            <div className="bg-white border-b border-slate-200 p-4 sticky top-0 z-10 flex items-center justify-between shadow-sm">
                <button onClick={() => setSelectedTemplateId('')} className="p-2 -ml-2 text-slate-600 hover:text-slate-900 transition-colors">
                    <Lucide.ArrowLeft size={24} />
                </button>
                <h1 className="font-bold text-lg text-slate-800 truncate">{activeTemplate.name}</h1>
                <div className="w-8"></div>
            </div>
             <form onSubmit={handleSubmit} className="p-4 max-w-2xl mx-auto space-y-6">
                <Card className="p-4">
                    <label className="block text-sm font-semibold text-slate-700 mb-2">Nombre del Responsable</label>
                    <input type="text" required className="w-full p-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none transition-all" value={operatorName} onChange={(e) => setOperatorName(e.target.value)} placeholder="Ej. Juan Pérez" />
                </Card>

                {activeTemplate.categories.map((category, idx) => (
                     <div key={idx} className="mb-6">
                         <h3 className="bg-slate-800 text-white p-3 rounded-t-xl font-bold uppercase text-sm tracking-wider sticky top-16 z-0">
                             {category.name}
                         </h3>
                         <div className="bg-white rounded-b-xl border border-t-0 border-slate-200 divide-y divide-slate-100">
                             {category.items.map((item, itemIdx) => {
                                 const status = formData[`${category.name}::${item}`];
                                 return (
                                     <div key={itemIdx} className="p-4 flex flex-col md:flex-row md:items-start gap-4">
                                         <div className="flex-1 font-medium text-slate-800">{item}</div>
                                         <div className="flex flex-col gap-2 md:w-64 shrink-0">
                                             <div className="flex rounded-lg overflow-hidden border border-slate-300">
                                                 <button type="button" onClick={() => handleToggle(category.name, item, 'SI')} className={`flex-1 py-2 font-bold text-sm transition-colors ${status === 'SI' ? 'bg-green-500 text-white' : 'bg-slate-100 text-slate-500'}`}>SÍ</button>
                                                 <button type="button" onClick={() => handleToggle(category.name, item, 'NO')} className={`flex-1 py-2 font-bold text-sm transition-colors border-l border-slate-300 ${status === 'NO' ? 'bg-red-500 text-white' : 'bg-slate-100 text-slate-500'}`}>NO</button>
                                             </div>
                                             <input type="text" placeholder="Observaciones..." className="w-full p-2 text-sm border border-slate-300 rounded-md outline-none focus:border-blue-500" onChange={(e) => handleObservation(category.name, item, e.target.value)} />
                                         </div>
                                     </div>
                                 );
                             })}
                         </div>
                     </div>
                ))}
                
                <div className="fixed bottom-0 left-0 right-0 p-4 bg-white border-t shadow-[0_-4px_6px_-1px_rgba(0,0,0,0.05)] z-20">
                    <div className="max-w-2xl mx-auto flex gap-4">
                         <Button type="button" variant="outline" className="flex-1" onClick={() => setSelectedTemplateId('')}>Cancelar</Button>
                         <Button type="submit" className="flex-2 w-full py-3" disabled={isSubmitting}>
                             {isSubmitting ? 'Enviando...' : 'Firmar y Enviar'}
                         </Button>
                    </div>
                </div>
            </form>
        </div>
    );
};

const AdminView = ({ templates, submissions, onBack }) => {
    return (
        <div className="min-h-screen bg-slate-100 p-4 md:p-8">
            <div className="max-w-6xl mx-auto">
                <button onClick={onBack} className="mb-6 flex items-center text-slate-500 hover:text-slate-800 transition-colors">
                    <Lucide.ArrowLeft size={20} className="mr-2" /> Volver al inicio
                </button>
                <h1 className="text-3xl font-bold text-slate-800 mb-8 flex items-center gap-3">
                    <Lucide.Settings className="text-blue-600"/> Panel de Administración
                </h1>

                <Card className="p-6 mb-8">
                    <h2 className="text-xl font-bold text-slate-800 mb-4">Últimos Registros</h2>
                    <div className="overflow-x-auto">
                        <table className="w-full text-left text-sm text-slate-600">
                            <thead className="text-xs text-slate-700 uppercase bg-slate-100">
                                <tr>
                                    <th className="px-4 py-3 rounded-tl-lg">Fecha</th>
                                    <th className="px-4 py-3">Móvil</th>
                                    <th className="px-4 py-3">Responsable</th>
                                    <th className="px-4 py-3 rounded-tr-lg">Detalle</th>
                                </tr>
                            </thead>
                            <tbody>
                                {submissions.length === 0 ? (
                                    <tr><td colSpan="4" className="text-center py-6">No hay registros aún.</td></tr>
                                ) : (
                                    submissions.map(sub => (
                                        <tr key={sub.id} className="border-b border-slate-100 hover:bg-slate-50">
                                            <td className="px-4 py-3 whitespace-nowrap">{new Date(sub.date).toLocaleString()}</td>
                                            <td className="px-4 py-3 font-bold">{sub.templateName}</td>
                                            <td className="px-4 py-3">{sub.operatorName}</td>
                                            <td className="px-4 py-3">
                                                 <span className="bg-blue-100 text-blue-800 py-1 px-2 rounded-full text-xs font-bold border border-blue-200">
                                                     {sub.results.length} ítems
                                                 </span>
                                            </td>
                                        </tr>
                                    ))
                                )}
                            </tbody>
                        </table>
                    </div>
                </Card>
            </div>
        </div>
    );
};

export default function App() {
    const [view, setView] = useState('select');
    const [templates, setTemplates] = useState([]);
    const [submissions, setSubmissions] = useState([]);

    // Cargar datos al iniciar desde LocalStorage
    useEffect(() => {
        loadData();
    }, []);

    const loadData = () => {
        try {
            const storedTemplates = localStorage.getItem('go_templates');
            const storedSubmissions = localStorage.getItem('go_submissions');

            if (storedTemplates) {
                setTemplates(JSON.parse(storedTemplates));
            } else {
                setTemplates([DEFAULT_TEMPLATE]);
                localStorage.setItem('go_templates', JSON.stringify([DEFAULT_TEMPLATE]));
            }

            if (storedSubmissions) {
                setSubmissions(JSON.parse(storedSubmissions));
            } else {
                setSubmissions([]);
            }
        } catch (err) {
            console.error("Error cargando datos locales:", err);
        }
    };

    const handleSaveTemplate = async (template) => {
        const updatedTemplates = [...templates.filter(t => t.id !== template.id), template];
        setTemplates(updatedTemplates);
        localStorage.setItem('go_templates', JSON.stringify(updatedTemplates));
        loadData();
    };

    const handleSubmitChecklist = async (submission) => {
        const newSubmission = { ...submission, id: Date.now().toString() };
        const updatedSubmissions = [newSubmission, ...submissions];
        setSubmissions(updatedSubmissions);
        localStorage.setItem('go_submissions', JSON.stringify(updatedSubmissions));
        
        // Simular un pequeño retardo de red
        await new Promise(r => setTimeout(r, 600));
        
        // Show success message within the DOM implicitly by returning to select
        setView('select');
    };

    if (view === 'select') return (
        <div className="min-h-screen bg-slate-100 flex flex-col items-center justify-center p-4">
            <div className="text-center mb-12">
                <div className="bg-blue-600 w-20 h-20 rounded-2xl flex items-center justify-center mx-auto mb-6 shadow-lg shadow-blue-200">
                    <Lucide.ClipboardCheck size={40} className="text-white" />
                </div>
                <h1 className="text-4xl font-extrabold text-slate-800 mb-4 tracking-tight">GestionOperativa</h1>
                <p className="text-slate-500">Sistema de Control de Materiales</p>
            </div>
            <div className="grid md:grid-cols-2 gap-6 max-w-2xl mx-auto w-full">
                <button onClick={() => setView('operator')} className="group bg-white p-8 rounded-2xl shadow-md hover:shadow-xl hover:-translate-y-1 transition-all border border-slate-200 text-left flex flex-col items-center text-center">
                     <div className="bg-green-100 p-4 rounded-full mb-4 group-hover:bg-green-200 transition-colors">
                         <Lucide.Smartphone size={32} className="text-green-700" />
                     </div>
                    <h2 className="text-2xl font-bold text-slate-800 mb-2">Completar Check List</h2>
                    <p className="text-slate-500 text-sm">Modo optimizado para operadores</p>
                </button>
                <button onClick={() => setView('admin')} className="group bg-white p-8 rounded-2xl shadow-md hover:shadow-xl hover:-translate-y-1 transition-all border border-slate-200 text-left flex flex-col items-center text-center">
                    <div className="bg-blue-100 p-4 rounded-full mb-4 group-hover:bg-blue-200 transition-colors">
                        <Lucide.Monitor size={32} className="text-blue-700" />
                    </div>
                    <h2 className="text-2xl font-bold text-slate-800 mb-2">Administración</h2>
                    <p className="text-slate-500 text-sm">Revisar registros y planillas</p>
                </button>
            </div>
        </div>
    );
    
    if (view === 'operator') {
        return <OperatorView templates={templates} onSubmit={handleSubmitChecklist} onBack={() => setView('select')} />;
    }

    if (view === 'admin') {
        return <AdminView templates={templates} submissions={submissions} onBack={() => setView('select')} />;
    }

    return null;
}