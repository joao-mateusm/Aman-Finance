import React, { useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, UploadCloud, FileText, Loader2 } from 'lucide-react';
import { extractInvoiceFromPDF } from '../lib/pdfExtractor';
import { invoicesMock } from '../lib/mockInvoices';

export function UploadFatura() {
  const navigate = useNavigate();
  const [isDragging, setIsDragging] = useState(false);
  const [file, setFile] = useState<File | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      const droppedFile = e.dataTransfer.files[0];
      if (droppedFile.type === 'application/pdf') {
        setFile(droppedFile);
      } else {
        alert('Por favor, envie um arquivo PDF.');
      }
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setFile(e.target.files[0]);
    }
  };

  const handleAnalyzeReal = async () => {
    if (!file) return;
    setIsAnalyzing(true);
    
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = async () => {
      try {
        const base64 = (reader.result as string).split(',')[1];
        const transacoes = await extractInvoiceFromPDF(base64);
        
        // Save to local storage to pass to the next screen
        localStorage.setItem('invoiceResult', JSON.stringify(transacoes));
        navigate('/invoice-result');
      } catch (error) {
        console.error('Error analyzing PDF:', error);
        alert('Erro ao analisar o PDF. Verifique se a chave da API do Gemini está configurada e se o PDF é válido.');
        setIsAnalyzing(false);
      }
    };
    reader.onerror = () => {
      console.error('Error reading file');
      alert('Erro ao ler o arquivo.');
      setIsAnalyzing(false);
    };
  };

  const handleAnalyzeMock = () => {
    setIsAnalyzing(true);
    setTimeout(() => {
      // Use mock data for March 2025
      const transacoes = invoicesMock['Março 2025'];
      localStorage.setItem('invoiceResult', JSON.stringify(transacoes));
      navigate('/invoice-result');
    }, 1500);
  };

  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-4 selection:bg-primary/20">
      <div className="relative w-full max-w-[390px] h-[calc(100dvh-32px)] max-h-[780px] min-h-[600px] flex flex-col bg-card rounded-3xl overflow-hidden border border-border shadow-lg">
        
        {/* Header */}
        <header className="flex items-center gap-3 px-5 pt-6 pb-4 animate-slide-down">
          <button 
            onClick={() => navigate('/dashboard')}
            className="p-2 rounded-xl bg-muted hover:bg-muted/80 transition-colors text-foreground shrink-0"
          >
            <ArrowLeft size={20} />
          </button>
          <h1 className="text-lg font-bold text-secondary leading-tight">Subir fatura do cartão</h1>
        </header>

        <div className="flex-1 px-5 pb-8 flex flex-col">
          
          <div 
            className={`mt-6 border-2 border-dashed rounded-2xl p-8 text-center cursor-pointer transition-colors flex flex-col items-center justify-center gap-4 ${
              isDragging ? 'border-primary bg-primary/10' : 'border-primary/30 bg-primary/5 hover:bg-primary/10'
            }`}
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onDrop={handleDrop}
            onClick={() => fileInputRef.current?.click()}
          >
            <input 
              type="file" 
              accept="application/pdf" 
              className="hidden" 
              ref={fileInputRef}
              onChange={handleFileChange}
            />
            
            {file ? (
              <>
                <div className="w-16 h-16 rounded-full bg-primary/20 text-primary flex items-center justify-center">
                  <FileText size={32} />
                </div>
                <div>
                  <p className="text-sm font-bold text-secondary line-clamp-1">{file.name}</p>
                  <p className="text-xs text-muted-foreground mt-1">{(file.size / 1024 / 1024).toFixed(2)} MB</p>
                </div>
              </>
            ) : (
              <>
                <div className="w-16 h-16 rounded-full bg-primary/20 text-primary flex items-center justify-center">
                  <UploadCloud size={32} />
                </div>
                <div>
                  <p className="text-sm font-bold text-secondary">Arraste o PDF aqui</p>
                  <p className="text-xs text-muted-foreground mt-1">ou clique para selecionar</p>
                </div>
              </>
            )}
          </div>

          <div className="mt-6 p-4 rounded-2xl bg-muted/50 border border-border">
            <p className="text-xs text-muted-foreground text-center leading-relaxed">
              Aceitamos faturas em PDF dos principais bancos: Nubank, Inter, XP, Itaú, Bradesco, C6 Bank, entre outros.
            </p>
          </div>

          <div className="mt-auto pt-6 space-y-3">
            {file && (
              <button 
                onClick={handleAnalyzeReal}
                disabled={isAnalyzing}
                className="w-full py-4 rounded-2xl bg-primary text-primary-foreground font-bold text-sm shadow-md transition-all active:scale-95 flex items-center justify-center gap-2 disabled:opacity-70"
              >
                {isAnalyzing ? (
                  <><Loader2 size={18} className="animate-spin" /> Analisando...</>
                ) : (
                  'Analisar com Gemini →'
                )}
              </button>
            )}
            
            <button 
              onClick={handleAnalyzeMock}
              disabled={isAnalyzing}
              className={`w-full py-4 rounded-2xl font-bold text-sm shadow-sm transition-all active:scale-95 flex items-center justify-center gap-2 ${
                file ? 'bg-muted text-foreground hover:bg-muted/80' : 'bg-primary text-primary-foreground shadow-md hover:bg-primary/90'
              } disabled:opacity-70`}
            >
              {isAnalyzing && !file ? (
                <><Loader2 size={18} className="animate-spin" /> Carregando exemplo...</>
              ) : (
                'Usar dados de exemplo →'
              )}
            </button>
          </div>

        </div>
      </div>
    </div>
  );
}
