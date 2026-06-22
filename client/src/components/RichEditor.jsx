import { useEditor, EditorContent } from '@tiptap/react';
import { StarterKit } from '@tiptap/starter-kit';
import { Highlight } from '@tiptap/extension-highlight';
import { TextStyle } from '@tiptap/extension-text-style';
import { Bold, Italic, List, ListOrdered, Highlighter, Type } from 'lucide-react';
import { useEffect } from 'react';

const RichEditor = ({ content, onChange, placeholder }) => {
    const editor = useEditor({
        extensions: [
            StarterKit,
            Highlight.configure({ multicolor: true }),
            TextStyle.extend({
                addAttributes() {
                    return {
                        fontSize: {
                            default: null,
                            parseHTML: element => element.style.fontSize,
                            renderHTML: attributes => {
                                if (!attributes.fontSize) return {};
                                return { style: `font-size: ${attributes.fontSize}` };
                            },
                        },
                    };
                },
            }),
        ],
        immediatelyRender: false,
        content: '',
        onCreate: ({ editor }) => {
            if (content) {
                editor.commands.setContent(content);
            }
        },
        onUpdate: ({ editor }) => {
            onChange(editor.getHTML());
        },
        editorProps: {
            attributes: {
                class: 'prose prose-sm prose-invert m-4 w-full focus:outline-none min-h-[200px] prose-ul:list-disc prose-ol:list-decimal prose-li:ml-4',
            },
        },
    });

    // Sync content updates from parent (e.g. when loading a new day)
    useEffect(() => {
        if (editor && content && content !== editor.getHTML()) {
            // Use queueMicrotask to ensure we aren't in the middle of a render
            queueMicrotask(() => {
                editor.commands.setContent(content, false);
            });
        }
    }, [content, editor]);

    if (!editor) {
        return <div className="h-[200px] bg-slate-900/50 animate-pulse rounded-lg border border-white/5" />;
    }

    const MenuButton = ({ onClick, isActive, icon: Icon, title }) => (
        <button
            onClick={onClick}
            className={`p-2 rounded hover:bg-slate-700 transition-colors ${isActive ? 'text-emerald-400 bg-emerald-400/10' : 'text-gray-400'}`}
            title={title}
            type="button"
        >
            <Icon size={18} />
        </button>
    );

    return (
        <div className="flex flex-col border border-neutral-800 rounded-xl overflow-hidden bg-slate-900/30 focus-within:ring-1 focus-within:ring-indigo-500/50 transition-all h-full">
            {/* Toolbar */}
            <div className="flex items-center gap-1 p-2 bg-slate-800/80 border-b border-neutral-800">
                <MenuButton
                    onClick={() => editor.chain().focus().toggleBold().run()}
                    isActive={editor.isActive('bold')}
                    icon={Bold}
                    title="Bold"
                />
                <MenuButton
                    onClick={() => editor.chain().focus().toggleItalic().run()}
                    isActive={editor.isActive('italic')}
                    icon={Italic}
                    title="Italic"
                />
                <div className="w-px h-5 bg-gray-700 mx-1"></div>
                <MenuButton
                    onClick={() => editor.chain().focus().toggleBulletList().run()}
                    isActive={editor.isActive('bulletList')}
                    icon={List}
                    title="Bullet List"
                />
                <MenuButton
                    onClick={() => editor.chain().focus().toggleOrderedList().run()}
                    isActive={editor.isActive('orderedList')}
                    icon={ListOrdered}
                    title="Numbered List"
                />
                <div className="w-px h-5 bg-gray-700 mx-1"></div>
                <MenuButton
                    onClick={() => editor.chain().focus().toggleHighlight().run()}
                    isActive={editor.isActive('highlight')}
                    icon={Highlighter}
                    title="Highlight"
                />

                <div className="w-px h-5 bg-gray-700 mx-1"></div>
                
                {/* Font Size Menu */}
                <div className="flex items-center gap-1 bg-slate-900/50 rounded p-1 border border-neutral-700/50">
                    <Type size={14} className="text-gray-500 mx-1" title="Font Size" />
                    <button
                        onClick={() => editor.chain().focus().setMark('textStyle', { fontSize: '12px' }).run()}
                        className={`px-2 py-0.5 rounded transition-colors flex items-center justify-center font-serif text-[12px] ${editor.isActive('textStyle', { fontSize: '12px' }) ? 'text-emerald-400 bg-emerald-400/10' : 'text-gray-400 hover:bg-slate-700'}`}
                        title="Small (12px)"
                        type="button"
                    >
                        A
                    </button>
                    <button
                        onClick={() => editor.chain().focus().setMark('textStyle', { fontSize: null }).run()}
                        className={`px-2 py-0.5 rounded transition-colors flex items-center justify-center font-serif text-[14px] ${!editor.isActive('textStyle', { fontSize: '12px' }) && !editor.isActive('textStyle', { fontSize: '18px' }) ? 'text-emerald-400 bg-emerald-400/10' : 'text-gray-400 hover:bg-slate-700'}`}
                        title="Normal (14px)"
                        type="button"
                    >
                        A
                    </button>
                    <button
                        onClick={() => editor.chain().focus().setMark('textStyle', { fontSize: '18px' }).run()}
                        className={`px-2 py-0.5 rounded transition-colors flex items-center justify-center font-serif text-[18px] ${editor.isActive('textStyle', { fontSize: '18px' }) ? 'text-emerald-400 bg-emerald-400/10' : 'text-gray-400 hover:bg-slate-700'}`}
                        title="Large (18px)"
                        type="button"
                    >
                        A
                    </button>
                </div>
            </div>

            {/* Editor Area */}
            <div className="flex-1 overflow-y-auto cursor-text bg-slate-900/50" onClick={() => editor.chain().focus().run()}>
                <EditorContent editor={editor} className="h-full" />
            </div>

            {placeholder && editor.isEmpty && (
                <div className="absolute top-[60px] left-6 text-gray-600 pointer-events-none text-sm font-mono">
                    {placeholder}
                </div>
            )}

            <style>{`
                .ProseMirror ul { list-style-type: disc !important; padding-left: 1.5rem !important; }
                .ProseMirror ol { list-style-type: decimal !important; padding-left: 1.5rem !important; }
                .ProseMirror li { margin-top: 0.25em; margin-bottom: 0.25em; }
            `}</style>
        </div>
    );
};

export default RichEditor;
