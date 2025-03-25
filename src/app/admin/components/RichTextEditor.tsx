'use client'
import React, {useEffect, useRef, useState} from 'react'
import {ForwardRefEditor} from './ForwardRefEditor'
import {type MDXEditorMethods} from '@mdxeditor/editor'

interface RichTextEditorProps {
    markdown: string;
    onChange: (content: { value: string }) => void;
    isInvalid?: boolean;
}

const RichTextEditor: React.FC<RichTextEditorProps> = ({ markdown, onChange, isInvalid  }) => {
    const editorRef = useRef<MDXEditorMethods | null>(null);
    const handleOnChange = (content: string) => {
       onChange({ value: content });
    };
    return (
        <div style={{ border: isInvalid ? '1px solid red' : '0px solid #ced4da', borderRadius: '8px' }}>
            <ForwardRefEditor
                ref={editorRef}
                markdown={markdown}
                onChange={handleOnChange}
            />
        </div>
    );
};
export default RichTextEditor;
