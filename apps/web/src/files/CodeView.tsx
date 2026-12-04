/** CodeMirror 6, loaded on demand (React.lazy): read-only view with highlighting, or editor. */
import { defaultKeymap, history, historyKeymap } from '@codemirror/commands';
import { HighlightStyle, syntaxHighlighting, type LanguageSupport } from '@codemirror/language';
import { Compartment, EditorState } from '@codemirror/state';
import { EditorView, keymap, lineNumbers } from '@codemirror/view';
import { tags as t } from '@lezer/highlight';
import { useEffect, useRef } from 'react';

/** The grammar of a file, downloaded when a file of that kind is opened (each is its own chunk). */
async function language(name: string): Promise<LanguageSupport | null> {
  const ext = name.slice(name.lastIndexOf('.') + 1).toLowerCase();
  switch (ext) {
    case 'js': case 'mjs': case 'cjs': case 'jsx': return (await import('@codemirror/lang-javascript')).javascript({ jsx: true });
    case 'ts': case 'tsx': return (await import('@codemirror/lang-javascript')).javascript({ typescript: true, jsx: ext === 'tsx' });
    case 'py': return (await import('@codemirror/lang-python')).python();
    case 'json': case 'jsonl': return (await import('@codemirror/lang-json')).json();
    case 'md': case 'markdown': return (await import('@codemirror/lang-markdown')).markdown();
    case 'html': case 'htm': case 'svg': case 'xml': return (await import('@codemirror/lang-html')).html();
    case 'css': return (await import('@codemirror/lang-css')).css();
    case 'yaml': case 'yml': return (await import('@codemirror/lang-yaml')).yaml();
    default: return null;
  }
}

// Colours from the design tokens: ink for text, accent for keywords, muted for comments.
const highlight = HighlightStyle.define([
  { tag: [t.keyword, t.operatorKeyword, t.modifier], color: 'var(--color-accent-ink)' },
  { tag: [t.string, t.special(t.string), t.regexp], color: 'var(--color-warn)' },
  { tag: [t.number, t.bool, t.null, t.atom], color: 'var(--color-bad)' },
  { tag: [t.comment, t.meta], color: 'var(--color-ink-faint)', fontStyle: 'italic' },
  { tag: [t.heading], fontWeight: '600' },
  { tag: [t.propertyName, t.attributeName], color: 'var(--color-ink-soft)' },
  { tag: [t.link, t.url], color: 'var(--color-accent-ink)', textDecoration: 'underline' },
]);

const theme = EditorView.theme({
  '&': { fontSize: '12.5px', backgroundColor: 'transparent', color: 'var(--color-ink)', height: '100%' },
  '.cm-scroller': { fontFamily: "'JetBrains Mono Variable', ui-monospace, monospace", lineHeight: '1.6' },
  '.cm-gutters': { backgroundColor: 'transparent', color: 'var(--color-ink-faint)', border: 'none' },
  '.cm-activeLine, .cm-activeLineGutter': { backgroundColor: 'transparent' },
  '&.cm-focused': { outline: 'none' },
  '.cm-cursor': { borderLeftColor: 'var(--color-ink)' },
  '.cm-selectionBackground, &.cm-focused .cm-selectionBackground': { backgroundColor: 'var(--color-accent-soft) !important' },
});

export default function CodeView({ name, value, editable, onChange }: {
  name: string; value: string; editable: boolean; onChange?: (v: string) => void;
}) {
  const host = useRef<HTMLDivElement>(null);
  const view = useRef<EditorView | null>(null);
  const editableConf = useRef(new Compartment());
  const langConf = useRef(new Compartment());
  const changed = useRef(onChange);
  changed.current = onChange;

  // biome-ignore lint/correctness/useExhaustiveDependencies: dependencies chosen on purpose (see the comment of this hook)
  useEffect(() => {
    const v = new EditorView({
      parent: host.current!,
      state: EditorState.create({
        doc: value,
        extensions: [
          lineNumbers(), history(), keymap.of([...defaultKeymap, ...historyKeymap]), EditorView.lineWrapping,
          syntaxHighlighting(highlight), theme, langConf.current.of([]),
          editableConf.current.of([EditorView.editable.of(editable), EditorState.readOnly.of(!editable)]),
          EditorView.updateListener.of((u) => { if (u.docChanged) changed.current?.(u.state.doc.toString()); }),
        ],
      }),
    });
    view.current = v;
    // the text shows at once; its colours come when the grammar is there (a file closed meanwhile is left alone)
    let gone = false;
    void language(name).then((lang) => {
      if (lang && !gone) v.dispatch({ effects: langConf.current.reconfigure(lang) });
    }, () => {});
    return () => { gone = true; v.destroy(); };
    // the document is set once per file; edits stay in the editor
  }, [name, value]);

  useEffect(() => {
    view.current?.dispatch({ effects: editableConf.current.reconfigure([EditorView.editable.of(editable), EditorState.readOnly.of(!editable)]) });
    if (editable) view.current?.focus();
  }, [editable]);

  return <div ref={host} className="h-full min-h-0 overflow-hidden" />;
}
