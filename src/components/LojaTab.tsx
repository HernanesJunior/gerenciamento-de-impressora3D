import React, { useEffect, useRef, useState } from 'react';
import { Eraser, Loader2, MapPin, Save } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { LojaInfo } from '../types';
import { cleanCep, formatCep } from '../utils/formatters';

export function LojaTab() {
  const { lojaInfo, saveLojaInfo, notify } = useApp();

  const [form, setForm] = useState<LojaInfo>(lojaInfo);
  const [buscandoCep, setBuscandoCep] = useState(false);
  const [cepErro, setCepErro] = useState('');

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const isDrawingRef = useRef(false);

  useEffect(() => {
    setForm(lojaInfo);
  }, [lojaInfo]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.clearRect(0, 0, canvas.width, canvas.height);
    if (lojaInfo.assinaturaDataUrl) {
      const img = new Image();
      img.onload = () => {
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
      };
      img.src = lojaInfo.assinaturaDataUrl;
    }
  }, [lojaInfo.assinaturaDataUrl]);

  const buscarViaCep = async (cepRaw: string) => {
    const digits = cleanCep(cepRaw);
    if (digits.length !== 8) {
      setCepErro('Informe um CEP válido com 8 dígitos.');
      return;
    }
    setCepErro('');
    setBuscandoCep(true);
    try {
      const res = await fetch(`https://viacep.com.br/ws/${digits}/json/`);
      if (!res.ok) throw new Error('Falha na consulta ViaCEP');
      const data = await res.json();
      if (data.erro) {
        setCepErro('CEP não encontrado na base do ViaCEP.');
        return;
      }
      const enderecoMontado = [
        data.logradouro,
        data.bairro ? `- ${data.bairro}` : '',
        data.localidade && data.uf ? `${data.localidade}/${data.uf}` : '',
      ]
        .filter(Boolean)
        .join(', ')
        .replace(', -', ' -');

      setForm((prev) => ({
        ...prev,
        cep: formatCep(digits),
        endereco: enderecoMontado,
        enderecoFiscal: prev.enderecoFiscal || enderecoMontado,
      }));
      notify('Endereço preenchido via ViaCEP.');
    } catch {
      setCepErro('Não foi possível consultar o ViaCEP. Verifique sua conexão.');
    } finally {
      setBuscandoCep(false);
    }
  };

  const handleCepChange = (val: string) => {
    const formatted = formatCep(val);
    setForm((prev) => ({ ...prev, cep: formatted }));
    setCepErro('');
    if (cleanCep(val).length === 8) {
      buscarViaCep(val);
    }
  };

  const getCoords = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return { x: 0, y: 0 };
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    return {
      x: (e.clientX - rect.left) * scaleX,
      y: (e.clientY - rect.top) * scaleY,
    };
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    canvas.setPointerCapture(e.pointerId);
    isDrawingRef.current = true;
    const { x, y } = getCoords(e);
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineWidth = 2.4;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.strokeStyle = '#0F172A';
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!isDrawingRef.current) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const { x, y } = getCoords(e);
    ctx.lineTo(x, y);
    ctx.stroke();
  };

  const handlePointerUp = () => {
    if (!isDrawingRef.current) return;
    isDrawingRef.current = false;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const dataUrl = canvas.toDataURL('image/png');
    setForm((prev) => ({ ...prev, assinaturaDataUrl: dataUrl }));
  };

  const limparAssinatura = () => {
    const canvas = canvasRef.current;
    if (canvas) {
      const ctx = canvas.getContext('2d');
      ctx?.clearRect(0, 0, canvas.width, canvas.height);
    }
    setForm((prev) => ({ ...prev, assinaturaDataUrl: '' }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    saveLojaInfo(form);
  };

  return (
    <div className="space-y-5 sm:space-y-6">
      <div>
        <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-slate-900">
          Dados da Empresa
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          Informações exibidas no cabeçalho dos orçamentos, recibos e relatórios em PDF.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="grid grid-cols-1 gap-5 sm:gap-6 lg:grid-cols-12">
        {/* Company Identification & Address */}
        <section className="rounded-2xl border border-slate-200/90 bg-white p-4 shadow-[0_1px_2px_rgba(15,23,42,0.03)] sm:p-6 lg:col-span-7">
          <h2 className="text-base font-semibold text-slate-900">Identificação e Endereço</h2>

          <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label className="block text-xs font-medium text-slate-700">Nome da Empresa *</label>
              <input
                type="text"
                required
                value={form.nomeEmpresa}
                onChange={(e) => setForm((p) => ({ ...p, nomeEmpresa: e.target.value }))}
                placeholder="Nome"
                className="mt-1.5 min-h-[44px] w-full rounded-xl border border-slate-300 px-3.5 py-2 text-base sm:text-sm text-slate-900 focus:border-sky-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700">Documento (CNPJ / CPF)</label>
              <input
                type="text"
                value={form.documento}
                onChange={(e) => setForm((p) => ({ ...p, documento: e.target.value }))}
                placeholder="00.000.000/0001-00"
                className="mt-1.5 min-h-[44px] w-full rounded-xl border border-slate-300 px-3.5 py-2 font-mono-tabular text-base sm:text-sm text-slate-900 focus:border-sky-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700">Telefone</label>
              <input
                type="tel"
                value={form.telefone}
                onChange={(e) => setForm((p) => ({ ...p, telefone: e.target.value }))}
                placeholder="+55 (00) 00000-0000"
                className="mt-1.5 min-h-[44px] w-full rounded-xl border border-slate-300 px-3.5 py-2 text-base sm:text-sm text-slate-900 focus:border-sky-500 focus:outline-none"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block text-xs font-medium text-slate-700">E-mail Comercial</label>
              <input
                type="email"
                value={form.email}
                onChange={(e) => setForm((p) => ({ ...p, email: e.target.value }))}
                placeholder="contato@empresa.com.br"
                className="mt-1.5 min-h-[44px] w-full rounded-xl border border-slate-300 px-3.5 py-2 text-base sm:text-sm text-slate-900 focus:border-sky-500 focus:outline-none"
              />
            </div>

            {/* CEP with ViaCEP */}
            <div className="sm:col-span-2">
              <label className="block text-xs font-medium text-slate-700">
                CEP (preenchimento automático via ViaCEP)
              </label>
              <div className="mt-1.5 flex gap-2">
                <input
                  type="text"
                  inputMode="numeric"
                  value={form.cep}
                  onChange={(e) => handleCepChange(e.target.value)}
                  placeholder="00000-000"
                  maxLength={9}
                  className="min-h-[44px] flex-1 sm:flex-none sm:w-44 rounded-xl border border-slate-300 px-3.5 py-2 font-mono-tabular text-base sm:text-sm text-slate-900 focus:border-sky-500 focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => buscarViaCep(form.cep)}
                  disabled={buscandoCep}
                  className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50 whitespace-nowrap shrink-0"
                >
                  {buscandoCep ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  ) : (
                    <MapPin className="h-3.5 w-3.5 text-sky-600" />
                  )}
                  Buscar CEP
                </button>
              </div>
              {cepErro && <p className="mt-1 text-xs text-red-600">{cepErro}</p>}
            </div>

            <div className="sm:col-span-2">
              <label className="block text-xs font-medium text-slate-700">Endereço Comercial</label>
              <input
                type="text"
                value={form.endereco}
                onChange={(e) => setForm((p) => ({ ...p, endereco: e.target.value }))}
                placeholder="Logradouro, número, bairro, cidade/UF"
                className="mt-1.5 min-h-[44px] w-full rounded-xl border border-slate-300 px-3.5 py-2 text-base sm:text-sm text-slate-900 focus:border-sky-500 focus:outline-none"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block text-xs font-medium text-slate-700">Endereço Fiscal</label>
              <input
                type="text"
                value={form.enderecoFiscal}
                onChange={(e) => setForm((p) => ({ ...p, enderecoFiscal: e.target.value }))}
                placeholder="Caso diferente do endereço comercial"
                className="mt-1.5 min-h-[44px] w-full rounded-xl border border-slate-300 px-3.5 py-2 text-base sm:text-sm text-slate-900 focus:border-sky-500 focus:outline-none"
              />
            </div>
          </div>
        </section>

        {/* Manual Signature Pad */}
        <section className="flex flex-col justify-between rounded-2xl border border-slate-200/90 bg-white p-4 shadow-[0_1px_2px_rgba(15,23,42,0.03)] sm:p-6 lg:col-span-5">
          <div>
            <div className="flex items-center justify-between gap-2">
              <div>
                <h2 className="text-base font-semibold text-slate-900">Assinatura Manual</h2>
                <p className="text-xs text-slate-500">
                  Desenhe abaixo com o dedo ou mouse
                </p>
              </div>
              <button
                type="button"
                onClick={limparAssinatura}
                className="inline-flex min-h-[40px] items-center gap-1 rounded-xl border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-50"
              >
                <Eraser className="h-3.5 w-3.5" />
                Limpar
              </button>
            </div>

            <div className="mt-4 overflow-hidden rounded-xl border border-dashed border-slate-300 bg-slate-50">
              <canvas
                ref={canvasRef}
                width={480}
                height={180}
                onPointerDown={handlePointerDown}
                onPointerMove={handlePointerMove}
                onPointerUp={handlePointerUp}
                onPointerCancel={handlePointerUp}
                className="h-44 w-full touch-none cursor-crosshair bg-white"
              />
            </div>
            <p className="mt-2 text-xs text-slate-500">
              {form.assinaturaDataUrl
                ? 'Assinatura capturada e pronta para documentos em PDF.'
                : 'Nenhuma assinatura desenhada ainda.'}
            </p>
          </div>

          <div className="mt-6 border-t border-slate-100 pt-4">
            <button
              type="submit"
              className="flex min-h-[46px] w-full items-center justify-center gap-2 rounded-xl bg-sky-600 px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-sky-700 active:scale-[0.98]"
            >
              <Save className="h-4 w-4" />
              Salvar Dados da Empresa
            </button>
          </div>
        </section>
      </form>
    </div>
  );
}
