-- =====================================================================
-- DADOS DEMONSTRATIVOS (EXEMPLOS) — substitua tudo pelo painel /admin
-- Itens de exemplo estão marcados com "[EXEMPLO]" quando são fictícios.
-- =====================================================================

insert into public.payment_settings (id, pix_enabled, pix_key, pix_key_type, pix_receiver_name, pix_receiver_city,
  pix_instructions, card_enabled, infinitepay_handle, infinitepay_generic_link, card_instructions, card_fee_percent)
values (1, true, 'exemplo@email.com', 'email', 'DEBORA E DIOGO', 'RIO DE JANEIRO',
  'Abra o app do seu banco, escolha Pix > Ler QR Code ou Pix Copia e Cola, e confira o valor antes de confirmar.',
  true, null, null,
  'O pagamento é feito no checkout oficial da InfinitePay. Lá você escolhe à vista ou parcelado e vê o valor final antes de confirmar.',
  0)
on conflict (id) do nothing;

insert into public.site_settings (id, draft) values (1, $json$
{
  "couple": { "bride": "Débora", "groom": "Diogo", "monogram": "D&D", "logoUrl": "" },
  "wedding": { "date": "2027-11-20T16:00:00-03:00", "dateLabel": "20 de novembro de 2027", "city": "Rio de Janeiro" },
  "hero": {
    "kicker": "Nosso grande dia",
    "phrase": "De todos os caminhos, escolhemos o que nos leva um ao outro.",
    "photoUrl": "/demo/hero-cortejo.jpg",
    "photoMobileUrl": "/demo/casal-retrato.jpg",
    "showCountdown": true,
    "ctaRsvp": "Confirmar presença",
    "ctaGifts": "Lista de presentes"
  },
  "theme": {
    "colors": { "ivory": "#FBF8F2", "cream": "#F3ECE1", "cafe": "#4A3428", "champagne": "#D9C4A5", "gold": "#A88A55", "olive": "#7C8466", "ink": "#2E241E" },
    "fonts": { "display": "Cormorant Garamond", "serif": "Cormorant Garamond", "script": "Pinyon Script", "sans": "Jost" }
  },
  "music": { "enabled": true, "url": "", "title": "Nossa música" },
  "contact": { "whatsapp": "5521999999999", "email": "exemplo@email.com", "instagram": "", "phrase": "Qualquer dúvida, fale com a gente." },
  "venue": {
    "name": "Celeiro Blanc RJ",
    "address": "Endereço de exemplo — atualize no painel, Rio de Janeiro - RJ",
    "mapsQuery": "Celeiro Blanc RJ",
    "photos": ["/demo/celeiro-esq.jpg", "/demo/celeiro-dir.jpg", "/demo/noivos-cortejo.jpg"],
    "parking": "[EXEMPLO] Estacionamento gratuito no local, com manobristas a partir das 15h30.",
    "notes": [
      "[EXEMPLO] A cerimônia começa pontualmente — chegue com 30 minutos de antecedência.",
      "[EXEMPLO] O evento acontece ao ar livre: sugerimos saltos grossos ou bloco.",
      "[EXEMPLO] Haverá transfer de volta para a região central ao final da festa."
    ]
  },
  "dressCode": {
    "style": "Esporte fino elegante",
    "intro": "Queremos todos confortáveis e elegantes para celebrar com a gente ao ar livre, ao entardecer.",
    "women": "Vestidos longos ou midi e macacões elegantes. Tecidos fluidos combinam com o celeiro e o jardim.",
    "men": "Terno, ou calça social com camisa e blazer. Gravata opcional.",
    "suggestedColors": ["#6E1F2A", "#1F4A3D", "#1E2C4F", "#B4532A", "#9E4A5A", "#B0566A", "#C8962E", "#1E1E1E", "#D47A82"],
    "menColors": ["#1E2C4F", "#6B6B6B", "#1E1E1E"],
    "avoid": "Evite branco, off-white, marfim, champagne e os tons pastel reservados ao cortejo.",
    "avoidColors": ["#FFFFFF", "#F6F1E7", "#EFE6D2", "#E8D5B5", "#CD9699", "#C5B3D1", "#ACB19C", "#A6BACD"],
    "womenImages": ["/demo/vestido-rosa.jpg"],
    "menImages": ["/demo/padrinhos.jpg"]
  },
  "rsvp": {
    "deadline": "2027-10-01T23:59:00-03:00",
    "intro": "Sua presença é o nosso maior presente. Confirme até a data limite.",
    "messageYes": "Que alegria! Mal podemos esperar para celebrar com você.",
    "messageNo": "Sentiremos sua falta. Obrigado por nos avisar com carinho."
  },
  "gifts": {
    "intro": "Sua presença já é tudo. Mas, se quiser nos presentear, escolhemos experiências e itens para o início da nossa vida juntos.",
    "thanks": "Recebemos seu carinho! Assim que o pagamento for confirmado, o presente aparece para nós com a sua mensagem."
  },
  "seo": {
    "title": "Débora & Diogo — 20.11.2027",
    "description": "Celebre conosco o casamento de Débora & Diogo no Celeiro Blanc RJ.",
    "ogImage": "/demo/hero-cortejo.jpg",
    "siteUrl": ""
  },
  "privacy": {
    "text": "Coletamos apenas os dados necessários para organizar o casamento: nome, acompanhantes, restrições alimentares e mensagens. Os dados são acessados somente pelos noivos, não são compartilhados com terceiros e serão excluídos até 6 meses após o evento. Para solicitar acesso, correção ou exclusão dos seus dados (LGPD, Lei 13.709/2018), fale com os noivos pelo contato informado no site.",
    "indexable": true
  },
  "maintenance": { "enabled": false, "message": "Estamos preparando tudo com muito carinho. Volte em breve." },
  "footer": { "phrase": "Amor em cada detalhe" }
}
$json$::jsonb)
on conflict (id) do nothing;

insert into public.sections (key, menu_label, title, subtitle, body, sort_order, in_menu) values
  ('historia',  'Nossa história', 'Nossa história', 'Como tudo começou', 'Um encontro, uma conversa que não terminou mais — e uma vida inteira pela frente.', 1, true),
  ('cerimonia', 'O grande dia', 'Cerimônia & Recepção', 'Onde e quando', 'Preparamos cada detalhe para receber vocês no Celeiro Blanc.', 2, true),
  ('padrinhos', 'Padrinhos', 'Nossos padrinhos', 'Pessoas que escolhemos para estar ao nosso lado', 'Cada casal recebeu uma cor da nossa paleta e um manual feito especialmente para ele.', 3, true),
  ('dresscode', 'Dress code', 'Dress code', 'Esporte fino elegante', '', 4, true),
  ('presentes', 'Presentes', 'Lista de presentes', 'Com carinho', '', 5, true),
  ('rsvp',      'Confirmar presença', 'Confirme sua presença', 'RSVP', '', 6, true),
  ('galeria',   'Galeria', 'Galeria', 'Momentos', 'Alguns registros do nosso caminho até aqui.', 7, true),
  ('recados',   'Recados', 'Mural de recados', 'Deixe seu carinho', 'Escreva uma mensagem para os noivos. Ela aparece aqui depois de aprovada.', 8, true),
  ('faq',       'Dúvidas', 'Perguntas frequentes', 'Tudo o que você precisa saber', '', 9, true)
on conflict (key) do nothing;

insert into public.timeline_items (happened_on, date_label, title, body, photo_url, sort_order) values
  ('2025-10-15', '15 de outubro de 2025', 'O começo de nós', '[EXEMPLO] Escreva aqui como vocês se conheceram e o dia em que começaram a namorar.', '/demo/noivos-cortejo.jpg', 1),
  ('2026-06-13', '13 de junho de 2026', 'O pedido', '[EXEMPLO] Conte como foi o pedido de noivado — onde, quem chorou primeiro e o que foi dito.', '/demo/casal-retrato.jpg', 2),
  ('2027-11-20', 'Novembro de 2027', 'O nosso sim', 'E agora, o capítulo que queremos viver ao lado de quem amamos: o nosso casamento no Celeiro Blanc.', '/demo/hero-cortejo.jpg', 3);

insert into public.events (kind, title, starts_at, ends_at, venue_name, address, maps_query, description, photos, sort_order) values
  ('ceremony', 'Cerimônia', '2027-11-20T16:00:00-03:00', '2027-11-20T17:00:00-03:00', 'Celeiro Blanc RJ', 'Endereço de exemplo — atualize no painel, Rio de Janeiro - RJ', 'Celeiro Blanc RJ', 'Cerimônia ao ar livre, no jardim do celeiro, ao pôr do sol.', '{/demo/celeiro-esq.jpg}', 1),
  ('reception', 'Recepção', '2027-11-20T17:30:00-03:00', '2027-11-21T01:00:00-03:00', 'Celeiro Blanc RJ', 'Endereço de exemplo — atualize no painel, Rio de Janeiro - RJ', 'Celeiro Blanc RJ', 'Jantar, pista e muita celebração no salão do celeiro.', '{/demo/celeiro-dir.jpg}', 2);

insert into public.palettes (name, hex, reference_images, sort_order) values
  ('Rosa antigo', '#CD9699', '{/demo/vestido-rosa.jpg}', 1),
  ('Lavanda', '#C5B3D1', '{/demo/vestido-lavanda.jpg}', 2),
  ('Verde sálvia', '#ACB19C', '{}', 3),
  ('Azul serenity', '#A6BACD', '{}', 4),
  ('Pêssego', '#F2C1A3', '{}', 5),
  ('Champagne rosado', '#E8C6B7', '{}', 6),
  ('Nude rosé', '#E1C8AD', '{}', 7),
  ('Amarelo manteiga', '#F1D49E', '{}', 8);

-- Casais de padrinhos de exemplo (nomes fictícios)
with p as (select name, hex, sort_order from public.palettes)
insert into public.godparent_couples (slug, godfather_name, godmother_name, photo_url, short_message, dress_color_name, dress_hex, tie_hex, sort_order, visibility)
select v.slug, v.gf, v.gm, v.photo, v.msg, p.name, p.hex, p.hex, p.sort_order, v.vis
from (values
  ('ana-e-bruno', 'Bruno [EXEMPLO]', 'Ana [EXEMPLO]', '/demo/madrinhas.jpg', 'Vocês estiveram em cada capítulo. Não poderia faltar neste.', 1, 'public'),
  ('carla-e-daniel', 'Daniel [EXEMPLO]', 'Carla [EXEMPLO]', '/demo/padrinhos.jpg', 'Amizade que virou família.', 2, 'public'),
  ('elisa-e-fabio', 'Fábio [EXEMPLO]', 'Elisa [EXEMPLO]', '/demo/noivos-cortejo.jpg', 'Obrigado por segurarem nossas mãos.', 3, 'link')
) as v(slug, gf, gm, photo, msg, ord, vis)
join p on p.sort_order = v.ord;

insert into public.manuals (couple_id, personal_message, dress_guidelines, dress_length, dress_reference_images, suit_color,
  suit_guidelines, shirt, shoes, accessories, arrival_time, schedule, rehearsal, recommendations)
select c.id,
  'Queridos ' || split_part(c.godmother_name, ' ', 1) || ' e ' || split_part(c.godfather_name, ' ', 1) || ', ter vocês no altar é um presente. Preparamos este manual com carinho para que tudo seja leve e lindo. [EXEMPLO]',
  'Liberdade total para escolher o modelo, desde que na cor indicada. Prefira tecidos fluidos (chiffon, crepe ou musseline) e tons foscos.',
  'Longo, até o chão.',
  (select reference_images from public.palettes where hex = c.dress_hex limit 1),
  'Fendi / areia', 'Terno de duas peças, corte slim, em tom fendi ou areia. Evite brilho ou texturas marcadas.',
  'Camisa branca social, colarinho tradicional.', 'Sapato social marrom e cinto marrom no mesmo tom.',
  'Gravata na cor da madrinha (enviaremos de presente). Lapela com flor branca fornecida no dia.',
  '14h30',
  '[{"time":"14h30","title":"Chegada dos padrinhos"},{"time":"15h00","title":"Fotos com os noivos"},{"time":"15h45","title":"Posicionamento para o cortejo"},{"time":"16h00","title":"Cerimônia"},{"time":"17h30","title":"Recepção"}]'::jsonb,
  '[EXEMPLO] Ensaio na sexta-feira, 19/11, às 18h, no próprio Celeiro Blanc.',
  'Venham alimentados e hidratados, tragam um sapato reserva confortável e aproveitem cada minuto com a gente!'
from public.godparent_couples c;

insert into public.gift_categories (name, slug, sort_order) values
  ('Lua de mel', 'lua-de-mel', 1), ('Experiências', 'experiencias', 2), ('Nossa casa', 'nossa-casa', 3), ('Divertidos', 'divertidos', 4);

insert into public.gifts (category_id, name, description, price_cents, quantity, featured, sort_order)
select c.id, g.name, g.descr, g.price, g.qty, g.feat, g.ord
from (values
  ('lua-de-mel', 'Café da manhã da lua de mel', 'Um café da manhã à beira-mar para começarmos o dia como recém-casados.', 25000, 4, true, 1),
  ('lua-de-mel', 'Jantar romântico', 'Um jantar à luz de velas em algum lugar inesquecível.', 48000, 2, true, 2),
  ('lua-de-mel', 'Passeio de barco', 'Um fim de tarde no mar, com brinde ao pôr do sol.', 65000, 1, false, 3),
  ('lua-de-mel', 'Cota da lua de mel', 'Ajude a construir nossa viagem dos sonhos — uma cota por vez.', 20000, null, true, 4),
  ('lua-de-mel', 'Diária de hotel', 'Uma noite em um hotel charmoso durante a viagem.', 90000, 3, false, 5),
  ('lua-de-mel', 'Passagens aéreas', 'Uma parte das passagens que vão nos levar à lua de mel.', 150000, 2, false, 6),
  ('nossa-casa', 'Air fryer', 'Para os jantares práticos da vida a dois.', 60000, 1, false, 7),
  ('nossa-casa', 'Jogo de taças de cristal', 'Para todos os brindes que ainda vamos fazer.', 38000, 1, false, 8),
  ('nossa-casa', 'Enxoval de cama', 'Lençóis macios para a casa nova.', 42000, 1, false, 9),
  ('experiencias', 'Aula de dança para os noivos', 'Para a valsa sair sem pisões.', 30000, 1, false, 10),
  ('experiencias', 'Spa day do casal', 'Um dia de descanso depois de tanta organização.', 55000, 1, false, 11),
  ('divertidos', 'Ajuda para o noivo não chorar no altar', 'Spoiler: não vai adiantar.', 15000, null, false, 12),
  ('divertidos', 'Kit sobrevivência pós-festa', 'Água de coco, analgésico e muito pão de queijo.', 9000, null, false, 13)
) as g(cat, name, descr, price, qty, feat, ord)
join public.gift_categories c on c.slug = g.cat;

insert into public.guest_groups (name, code, max_people, children_allowed, notes) values
  ('Família Exemplo Silva', 'SILVA1', 4, true, '[EXEMPLO]'),
  ('Marina Exemplo', 'MARINA', 2, false, '[EXEMPLO]'),
  ('Pedro Exemplo', 'PEDRO1', 1, false, '[EXEMPLO]');

insert into public.guests (group_id, name, is_primary, is_companion, is_child, sort_order)
select g.id, v.name, v.prim, v.comp, v.child, v.ord
from (values
  ('SILVA1', 'Roberto Exemplo Silva', true, false, false, 1),
  ('SILVA1', 'Luciana Exemplo Silva', false, false, false, 2),
  ('SILVA1', 'Theo Exemplo Silva', false, false, true, 3),
  ('SILVA1', '', false, true, true, 4),
  ('MARINA', 'Marina Exemplo', true, false, false, 1),
  ('MARINA', '', false, true, false, 2),
  ('PEDRO1', 'Pedro Exemplo', true, false, false, 1)
) as v(code, name, prim, comp, child, ord)
join public.guest_groups g on g.code = v.code;

insert into public.albums (title, slug, sort_order) values ('Nós dois', 'nos-dois', 1), ('O cortejo', 'cortejo', 2);
insert into public.photos (album_id, url, caption, sort_order)
select a.id, v.url, v.caption, v.ord from (values
  ('nos-dois', '/demo/casal-retrato.jpg', '[EXEMPLO] Nosso primeiro ensaio', 1),
  ('nos-dois', '/demo/noivos-cortejo.jpg', '[EXEMPLO] Olhares', 2),
  ('cortejo', '/demo/hero-cortejo.jpg', '[EXEMPLO] O cortejo completo', 3),
  ('cortejo', '/demo/madrinhas.jpg', '[EXEMPLO] As madrinhas', 4),
  ('cortejo', '/demo/padrinhos.jpg', '[EXEMPLO] Os padrinhos', 5),
  ('nos-dois', '/demo/celeiro-esq.jpg', '[EXEMPLO] O celeiro', 6),
  ('nos-dois', '/demo/celeiro-dir.jpg', '[EXEMPLO] Luzes do jardim', 7)
) as v(slug, url, caption, ord) join public.albums a on a.slug = v.slug;

insert into public.messages (author, body, status) values
  ('Tia Exemplo', '[EXEMPLO] Que Deus abençoe essa união linda! Amo vocês.', 'approved'),
  ('Amigo Exemplo', '[EXEMPLO] Mal posso esperar pela festa!', 'pending');

insert into public.faqs (category, question, answer, sort_order) values
  ('Horários', 'Que horas devo chegar?', 'A cerimônia começa às 16h em ponto. Recomendamos chegar a partir das 15h30.', 1),
  ('Vestimenta', 'Qual é o dress code?', 'Esporte fino elegante. Veja a página de dress code para cores e referências.', 2),
  ('Estacionamento', 'Há estacionamento no local?', 'Sim, o Celeiro Blanc possui estacionamento com manobristas. [EXEMPLO]', 3),
  ('Crianças', 'Posso levar crianças?', 'As crianças autorizadas aparecem nominalmente no seu convite ao confirmar presença.', 4),
  ('Acompanhantes', 'Posso levar acompanhante?', 'Os acompanhantes autorizados já constam no seu convite. Não é possível incluir pessoas além das indicadas.', 5),
  ('Presentes', 'Como funcionam os presentes?', 'Você escolhe um presente simbólico na nossa lista e paga por Pix ou cartão. O valor chega diretamente para nós.', 6),
  ('Confirmação', 'Até quando posso confirmar presença?', 'Até 1º de outubro de 2027. Você pode alterar sua resposta até essa data.', 7),
  ('Localização', 'Onde será o casamento?', 'No Celeiro Blanc, no Rio de Janeiro. Os links para Google Maps e Waze estão na seção do grande dia.', 8),
  ('Contato', 'Como falo com os noivos?', 'Pelo WhatsApp informado no rodapé do site.', 9);

-- Publica a versão inicial
update public.site_settings set
  published = jsonb_build_object('config', draft,
    'sections', (select coalesce(jsonb_agg(to_jsonb(s) order by s.sort_order), '[]'::jsonb) from public.sections s)),
  published_at = now()
where id = 1;
