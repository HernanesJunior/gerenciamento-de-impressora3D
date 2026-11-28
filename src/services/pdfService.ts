import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import { LojaInfo, OrcamentoDraft, Pedido } from '../types';
import { formatCurrency, formatDateBR, getMonthLabelBR } from '../utils/formatters';

function renderCompanyHeader(doc: jsPDF, loja: LojaInfo, tituloDocumento: string, subtitulo: string): number {
  const pageWidth = doc.internal.pageSize.getWidth();

  // Top dark slate header bar
  doc.setFillColor(15, 23, 42);
  doc.rect(0, 0, pageWidth, 34, 'F');

  // Sky blue accent thin rule
  doc.setFillColor(2, 132, 199);
  doc.rect(0, 34, pageWidth, 1.5, 'F');

  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(15);
  doc.text(loja.nomeEmpresa || 'Dreams3D', 14, 15);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);
  doc.setTextColor(203, 213, 225);
  const infoParts = [
    loja.documento ? `Doc: ${loja.documento}` : '',
    loja.telefone ? `Tel: ${loja.telefone}` : '',
    loja.email || '',
  ].filter(Boolean);
  if (infoParts.length > 0) {
    doc.text(infoParts.join('  |  '), 14, 22);
  }
  const addressLine = loja.endereco || loja.enderecoFiscal || '';
  if (addressLine) {
    doc.text(addressLine, 14, 28, { maxWidth: 115 });
  }

  // Right document title
  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(13);
  doc.text(tituloDocumento, pageWidth - 14, 16, { align: 'right' });

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  doc.setTextColor(56, 189, 248);
  doc.text(subtitulo, pageWidth - 14, 23, { align: 'right' });

  return 44;
}

function renderSignatureBlock(doc: jsPDF, loja: LojaInfo, startY: number): void {
  const pageHeight = doc.internal.pageSize.getHeight();
  let y = startY;
  if (y + 42 > pageHeight - 14) {
    doc.addPage();
    y = 24;
  }

  const centerX = doc.internal.pageSize.getWidth() / 2;

  if (loja.assinaturaDataUrl && loja.assinaturaDataUrl.startsWith('data:image/')) {
    try {
      doc.addImage(loja.assinaturaDataUrl, 'PNG', centerX - 28, y, 56, 20);
      y += 22;
    } catch {
      y += 14;
    }
  } else {
    y += 16;
  }

  doc.setDrawColor(100, 116, 139);
  doc.setLineWidth(0.4);
  doc.line(centerX - 42, y, centerX + 42, y);

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9);
  doc.setTextColor(15, 23, 42);
  doc.text(loja.nomeEmpresa || 'Responsável Técnico', centerX, y + 5, { align: 'center' });

  if (loja.documento) {
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8);
    doc.setTextColor(100, 116, 139);
    doc.text(loja.documento, centerX, y + 10, { align: 'center' });
  }
}

export function gerarOrcamentoPDF(orcamento: OrcamentoDraft, loja: LojaInfo): void {
  const doc = new jsPDF({ unit: 'mm', format: 'a4' });
  const dataHoje = formatDateBR(new Date().toISOString());
  let y = renderCompanyHeader(doc, loja, 'ORÇAMENTO', `Emissão: ${dataHoje}`);

  // Client & Quote Metadata box
  doc.setFillColor(248, 250, 252);
  doc.setDrawColor(226, 232, 240);
  doc.roundedRect(14, y, 182, 28, 2, 2, 'FD');

  doc.setTextColor(100, 116, 139);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8);
  doc.text('DADOS DO CLIENTE', 18, y + 6);

  doc.setTextColor(15, 23, 42);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10.5);
  doc.text(orcamento.clienteNome || 'Cliente não especificado', 18, y + 12);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);
  doc.setTextColor(51, 65, 85);
  const clientContact = [
    orcamento.clienteTelefone ? `Tel: ${orcamento.clienteTelefone}` : '',
    orcamento.clienteEmail ? `E-mail: ${orcamento.clienteEmail}` : '',
  ]
    .filter(Boolean)
    .join('  |  ');
  if (clientContact) doc.text(clientContact, 18, y + 18);
  if (orcamento.clienteEndereco) {
    doc.text(`Endereço: ${orcamento.clienteEndereco}`, 18, y + 23.5, { maxWidth: 120 });
  }

  if (orcamento.cidade) {
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8.5);
    doc.text(`Cidade: ${orcamento.cidade}`, 192, y + 12, { align: 'right' });
  }

  y += 35;

  if (orcamento.descricao) {
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(9);
    doc.setTextColor(15, 23, 42);
    doc.text('Descrição do Projeto / Escopo', 14, y);
    y += 5;
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9);
    doc.setTextColor(51, 65, 85);
    const lines = doc.splitTextToSize(orcamento.descricao, 182);
    doc.text(lines, 14, y);
    y += lines.length * 4.5 + 4;
  }

  const totalGeral = orcamento.itens.reduce((acc, item) => acc + item.subtotal, 0);

  autoTable(doc, {
    startY: y,
    head: [['Produto / Serviço', 'Qtd.', 'Valor Unit.', 'Subtotal']],
    body: orcamento.itens.map((item) => [
      item.nome,
      String(item.quantidade),
      formatCurrency(item.precoUnitario),
      formatCurrency(item.subtotal),
    ]),
    foot: [['', '', 'TOTAL GERAL', formatCurrency(totalGeral)]],
    theme: 'grid',
    headStyles: { fillColor: [15, 23, 42], textColor: 255, fontStyle: 'bold', fontSize: 9 },
    footStyles: {
      fillColor: [240, 249, 255],
      textColor: [3, 105, 161],
      fontStyle: 'bold',
      fontSize: 10,
    },
    columnStyles: {
      0: { cellWidth: 96 },
      1: { halign: 'center', cellWidth: 20 },
      2: { halign: 'right', cellWidth: 33 },
      3: { halign: 'right', cellWidth: 33 },
    },
    styles: { fontSize: 9, cellPadding: 3 },
  });

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  y = ((doc as any).lastAutoTable?.finalY ?? y + 30) + 10;

  // Commercial Conditions
  const details: Array<[string, string]> = [];
  if (orcamento.condicoesPagamento) details.push(['Condições de Pagamento:', orcamento.condicoesPagamento]);
  if (orcamento.chavePix) details.push(['Chave Pix:', orcamento.chavePix]);
  if (orcamento.garantia) details.push(['Garantia:', orcamento.garantia]);
  if (orcamento.observacoes) details.push(['Observações:', orcamento.observacoes]);

  if (details.length > 0) {
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(9.5);
    doc.setTextColor(15, 23, 42);
    doc.text('Condições Comerciais e Pagamento', 14, y);
    y += 6;

    details.forEach(([label, val]) => {
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(8.5);
      doc.setTextColor(71, 85, 105);
      doc.text(label, 14, y);
      doc.setFont('helvetica', 'normal');
      doc.setTextColor(15, 23, 42);
      const valLines = doc.splitTextToSize(val, 136);
      doc.text(valLines, 56, y);
      y += Math.max(5.5, valLines.length * 4.5 + 1.5);
    });
  }

  renderSignatureBlock(doc, loja, y + 10);

  const safeClient = (orcamento.clienteNome || 'cliente')
    .toLowerCase()
    .replace(/[^a-z0-9]+/gi, '-')
    .replace(/^-|-$/g, '');
  doc.save(`orcamento-${safeClient || 'impressao3d'}.pdf`);
}

export function gerarReciboPedidoPDF(pedido: Pedido, loja: LojaInfo): void {
  const doc = new jsPDF({ unit: 'mm', format: 'a4' });
  const dataConclusao = formatDateBR(pedido.dataConclusao || new Date().toISOString());
  let y = renderCompanyHeader(
    doc,
    loja,
    'RECIBO DE PEDIDO',
    `${pedido.numero}  •  Concluído em ${dataConclusao}`
  );

  doc.setFillColor(240, 253, 244);
  doc.setDrawColor(187, 247, 208);
  doc.roundedRect(14, y, 182, 22, 2, 2, 'FD');

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10);
  doc.setTextColor(22, 101, 52);
  doc.text(
    `Recebemos de ${pedido.clienteNome} a importância de ${formatCurrency(pedido.total)}.`,
    18,
    y + 9
  );
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);
  doc.setTextColor(21, 128, 61);
  doc.text(
    `Referente aos serviços/produtos de impressão 3D descritos abaixo. Pedido criado em ${formatDateBR(pedido.dataCriacao)} e concluído em ${dataConclusao}.`,
    18,
    y + 16,
    { maxWidth: 174 }
  );

  y += 29;

  autoTable(doc, {
    startY: y,
    head: [['Item / Descrição', 'Qtd.', 'Valor Unit.', 'Subtotal']],
    body: pedido.itens.map((item) => [
      item.nome,
      String(item.quantidade),
      formatCurrency(item.precoUnitario),
      formatCurrency(item.subtotal),
    ]),
    foot: [['', '', 'TOTAL PAGO', formatCurrency(pedido.total)]],
    theme: 'grid',
    headStyles: { fillColor: [15, 23, 42], textColor: 255, fontStyle: 'bold', fontSize: 9 },
    footStyles: {
      fillColor: [240, 253, 244],
      textColor: [22, 101, 52],
      fontStyle: 'bold',
      fontSize: 10,
    },
    columnStyles: {
      0: { cellWidth: 96 },
      1: { halign: 'center', cellWidth: 20 },
      2: { halign: 'right', cellWidth: 33 },
      3: { halign: 'right', cellWidth: 33 },
    },
    styles: { fontSize: 9, cellPadding: 3 },
  });

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  y = ((doc as any).lastAutoTable?.finalY ?? y + 30) + 10;

  if (pedido.garantia || pedido.condicoesPagamento || pedido.observacoes) {
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8.5);
    doc.setTextColor(71, 85, 105);
    if (pedido.condicoesPagamento) {
      doc.text(`Forma de pagamento: ${pedido.condicoesPagamento}`, 14, y);
      y += 5;
    }
    if (pedido.garantia) {
      doc.text(`Garantia: ${pedido.garantia}`, 14, y);
      y += 5;
    }
    if (pedido.observacoes) {
      doc.text(`Observações: ${pedido.observacoes}`, 14, y, { maxWidth: 182 });
      y += 8;
    }
  }

  renderSignatureBlock(doc, loja, y + 12);
  doc.save(`recibo-${pedido.numero.toLowerCase()}.pdf`);
}

export function gerarRelatorioMensalPDF(
  yearMonth: string,
  pedidosMes: Pedido[],
  loja: LojaInfo
): void {
  const doc = new jsPDF({ unit: 'mm', format: 'a4' });
  const mesLabel = getMonthLabelBR(yearMonth);
  let y = renderCompanyHeader(
    doc,
    loja,
    'RELATÓRIO MENSAL DE VENDAS',
    `Período: ${mesLabel.charAt(0).toUpperCase() + mesLabel.slice(1)}`
  );

  const concluidos = pedidosMes.filter((p) => p.status === 'Concluído');
  const faturamentoConcluido = concluidos.reduce((acc, p) => acc + p.total, 0);
  const ticketMedio = concluidos.length > 0 ? faturamentoConcluido / concluidos.length : 0;

  // Summary cards strip
  const boxW = 43;
  const gap = 3.3;
  const kpis = [
    { label: 'Faturamento Concluído', value: formatCurrency(faturamentoConcluido) },
    { label: 'Pedidos Concluídos', value: String(concluidos.length) },
    { label: 'Total de Pedidos no Mês', value: String(pedidosMes.length) },
    { label: 'Ticket Médio (Concl.)', value: formatCurrency(ticketMedio) },
  ];

  kpis.forEach((kpi, idx) => {
    const x = 14 + idx * (boxW + gap);
    doc.setFillColor(248, 250, 252);
    doc.setDrawColor(226, 232, 240);
    doc.roundedRect(x, y, boxW, 20, 1.5, 1.5, 'FD');

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.5);
    doc.setTextColor(100, 116, 139);
    doc.text(kpi.label, x + 3, y + 7);

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(10.5);
    doc.setTextColor(15, 23, 42);
    doc.text(kpi.value, x + 3, y + 15);
  });

  y += 28;

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10);
  doc.setTextColor(15, 23, 42);
  doc.text('Relação de Pedidos do Período', 14, y);
  y += 4;

  if (pedidosMes.length === 0) {
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9);
    doc.setTextColor(100, 116, 139);
    doc.text('Nenhum pedido registrado para o mês selecionado.', 14, y + 6);
  } else {
    autoTable(doc, {
      startY: y,
      head: [['Pedido', 'Data', 'Cliente', 'Status', 'Valor']],
      body: pedidosMes.map((p) => [
        p.numero,
        formatDateBR(p.dataCriacao),
        p.clienteNome,
        p.status,
        formatCurrency(p.total),
      ]),
      foot: [['', '', '', 'Faturamento Concluído', formatCurrency(faturamentoConcluido)]],
      theme: 'striped',
      headStyles: { fillColor: [15, 23, 42], textColor: 255, fontStyle: 'bold', fontSize: 8.5 },
      footStyles: {
        fillColor: [240, 249, 255],
        textColor: [3, 105, 161],
        fontStyle: 'bold',
        fontSize: 9,
      },
      columnStyles: {
        0: { cellWidth: 26 },
        1: { cellWidth: 24 },
        2: { cellWidth: 72 },
        3: { cellWidth: 28 },
        4: { halign: 'right', cellWidth: 32 },
      },
      styles: { fontSize: 8.5, cellPadding: 2.8 },
    });
  }

  doc.save(`relatorio-vendas-${yearMonth}.pdf`);
}
