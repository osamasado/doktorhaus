'use client'
import type { ForwardedRef } from 'react'
import '@mdxeditor/editor/style.css'
// import styles from '@/styles/admin/admin.module.css';
import {
    MDXEditor,
    type MDXEditorMethods,
    type MDXEditorProps,
    // CodeBlockEditorDescriptor,
    // DiffSourceToggleWrapper,
    // GenericJsxEditor,
    // InsertFrontmatter,
    // JsxComponentDescriptor,
    UndoRedo,
    codeBlockPlugin,
    codeMirrorPlugin,
    diffSourcePlugin,
    frontmatterPlugin,
    headingsPlugin,
    imagePlugin,
    jsxPlugin,
    linkPlugin,
    linkDialogPlugin,
    listsPlugin,
    markdownShortcutPlugin,
    quotePlugin,
    sandpackPlugin,
    tablePlugin,
    thematicBreakPlugin,
    toolbarPlugin,
    Separator,
    BlockTypeSelect,
    BoldItalicUnderlineToggles,
    // ListsToggle,
    // InsertImage,
    InsertTable,
    InsertThematicBreak,
    CreateLink

} from '@mdxeditor/editor'

async function imageUploadHandler(image: File) {
    const formData = new FormData()
    formData.append('image', image)
    // send the file to your server and return
    // the URL of the uploaded image in the response
    const response = await fetch('/uploads/pages', {
        method: 'POST',
        body: formData
    })
    const json = (await response.json()) as { url: string }
    return json.url
}

export default function InitializedMDXEditor({
                                                 editorRef,
                                                 markdown, // ✅ Use markdown from props
                                                 onChange, // ✅ Ensure onChange is passed
                                                 ...props
                                             }: { editorRef: ForwardedRef<MDXEditorMethods> | null } & MDXEditorProps) {
    return (
        <div>
            <MDXEditor
                markdown={markdown} // ✅ Use the passed markdown prop
                onChange={onChange} // ✅ Ensure onChange updates the state in the parent component
                plugins={[
                    headingsPlugin(),
                    listsPlugin(),
                    quotePlugin(),
                    thematicBreakPlugin(),
                    markdownShortcutPlugin(),
                    tablePlugin(),
                    imagePlugin({ imageUploadHandler }),
                    sandpackPlugin(),
                    jsxPlugin(),
                    linkPlugin(),
                    linkDialogPlugin(),
                    codeBlockPlugin(),
                    frontmatterPlugin(),
                    codeMirrorPlugin(),
                    diffSourcePlugin(),
                    toolbarPlugin({
                        // toolbarClassName: 'my-classname',
                        toolbarContents: () => (
                            <>
                                <UndoRedo />
                                <Separator />
                                <BlockTypeSelect />
                                <Separator />
                                <BoldItalicUnderlineToggles />
                                <Separator />
                                {/*<ListsToggle />*/}
                                {/*<Separator />*/}
                                {/*<InsertImage />*/}
                                <CreateLink />
                                <Separator />
                                <InsertTable />
                                <Separator />
                                <InsertThematicBreak />
                            </>
                        )
                    })
                ]}
                portal
                {...props}
                ref={editorRef}
            />
        </div>
    )
}
