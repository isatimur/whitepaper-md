// Words the engine prints on its own: "Contents", "Figure", "Page 3 of 12".
// The report's own text is never translated. Set "labels" in the JSON to override any of these.

const EN = {
  contents: 'Contents',
  abstract: 'Abstract',
  keywords: 'Keywords',
  figure: 'Figure',
  table: 'Table',
  figures: 'Figures',
  tables: 'Tables',
  notes: 'Notes',
  references: 'References',
  page: 'Page',
  of: 'of',
  section: 'Section',
  version: 'Version',
  date: 'Date',
  by: 'Prepared by',
  continued: 'continued',
  note: 'Note',
  key: 'Key finding',
  warning: 'Warning',
  tip: 'Tip',
  chapter: 'Chapter',
};

const OTHER = {
  pt: { contents: 'Índice', abstract: 'Resumo', keywords: 'Palavras-chave', figure: 'Figura', table: 'Tabela', figures: 'Figuras', tables: 'Tabelas', notes: 'Notas', references: 'Referências', page: 'Página', of: 'de', section: 'Secção', version: 'Versão', date: 'Data', by: 'Elaborado por', continued: 'continuação', note: 'Nota', key: 'Conclusão principal', warning: 'Atenção', tip: 'Dica', chapter: 'Capítulo' },
  es: { contents: 'Índice', abstract: 'Resumen', keywords: 'Palabras clave', figure: 'Figura', table: 'Tabla', figures: 'Figuras', tables: 'Tablas', notes: 'Notas', references: 'Referencias', page: 'Página', of: 'de', section: 'Sección', version: 'Versión', date: 'Fecha', by: 'Preparado por', continued: 'continuación', note: 'Nota', key: 'Hallazgo clave', warning: 'Aviso', tip: 'Consejo', chapter: 'Capítulo' },
  fr: { contents: 'Sommaire', abstract: 'Résumé', keywords: 'Mots-clés', figure: 'Figure', table: 'Tableau', figures: 'Figures', tables: 'Tableaux', notes: 'Notes', references: 'Références', page: 'Page', of: 'sur', section: 'Section', version: 'Version', date: 'Date', by: 'Préparé par', continued: 'suite', note: 'Note', key: 'Constat clé', warning: 'Attention', tip: 'Conseil', chapter: 'Chapitre' },
  de: { contents: 'Inhalt', abstract: 'Zusammenfassung', keywords: 'Schlüsselwörter', figure: 'Abbildung', table: 'Tabelle', figures: 'Abbildungen', tables: 'Tabellen', notes: 'Anmerkungen', references: 'Literatur', page: 'Seite', of: 'von', section: 'Abschnitt', version: 'Version', date: 'Datum', by: 'Verfasst von', continued: 'Fortsetzung', note: 'Hinweis', key: 'Kernergebnis', warning: 'Achtung', tip: 'Tipp', chapter: 'Kapitel' },
  ru: { contents: 'Содержание', abstract: 'Аннотация', keywords: 'Ключевые слова', figure: 'Рисунок', table: 'Таблица', figures: 'Рисунки', tables: 'Таблицы', notes: 'Примечания', references: 'Источники', page: 'Страница', of: 'из', section: 'Раздел', version: 'Версия', date: 'Дата', by: 'Подготовили', continued: 'продолжение', note: 'Примечание', key: 'Главный вывод', warning: 'Внимание', tip: 'Совет', chapter: 'Глава' },
  ar: { contents: 'المحتويات', abstract: 'الملخص', keywords: 'الكلمات المفتاحية', figure: 'الشكل', table: 'الجدول', figures: 'الأشكال', tables: 'الجداول', notes: 'ملاحظات', references: 'المراجع', page: 'صفحة', of: 'من', section: 'القسم', version: 'الإصدار', date: 'التاريخ', by: 'إعداد', continued: 'تابع', note: 'ملاحظة', key: 'النتيجة الرئيسية', warning: 'تنبيه', tip: 'نصيحة', chapter: 'الفصل' },
  he: { contents: 'תוכן עניינים', abstract: 'תקציר', keywords: 'מילות מפתח', figure: 'איור', table: 'טבלה', figures: 'איורים', tables: 'טבלאות', notes: 'הערות', references: 'מקורות', page: 'עמוד', of: 'מתוך', section: 'סעיף', version: 'גרסה', date: 'תאריך', by: 'הוכן על ידי', continued: 'המשך', note: 'הערה', key: 'ממצא מרכזי', warning: 'אזהרה', tip: 'טיפ', chapter: 'פרק' },
  ja: { contents: '目次', abstract: '要旨', keywords: 'キーワード', figure: '図', table: '表', figures: '図一覧', tables: '表一覧', notes: '注', references: '参考文献', page: 'ページ', of: '/', section: '節', version: '版', date: '日付', by: '作成', continued: '続き', note: '注記', key: '主な知見', warning: '注意', tip: 'ヒント', chapter: '章' },
};

export const LABEL_KEYS = Object.keys(EN);
export const LABEL_LANGS = ['en', ...Object.keys(OTHER)];

/** The labels for a language, with the document's own overrides on top. */
export function labelsFor(lang, overrides = {}) {
  const base = String(lang || 'en').toLowerCase().split('-')[0];
  const merged = { ...EN, ...(OTHER[base] || {}) };
  for (const [k, v] of Object.entries(overrides || {})) if (k in EN && typeof v === 'string') merged[k] = v;
  return merged;
}
