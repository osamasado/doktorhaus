'use client'
import React, {useEffect, useRef, useState} from 'react'
import {ForwardRefEditor} from './ForwardRefEditor'
import {type MDXEditorMethods} from '@mdxeditor/editor'

interface RichTextEditorProps {
    markdown: string;
    onChange: (content: { value: string }) => void;
}

const RichTextEditor: React.FC<RichTextEditorProps> = ({ markdown, onChange }) => {
    const editorRef = useRef<MDXEditorMethods | null>(null);
    const handleOnChange = (content: string) => {
       onChange({ value: content });
    };
    return (
        <ForwardRefEditor
            ref={editorRef}
            markdown={markdown} // ✅ Pass markdown state
            onChange={handleOnChange}
        />
    )
};
export default RichTextEditor;
