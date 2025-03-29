'use client'
import '@tailwindcss/typography'; /* Tailwind Typography */
import {
    MDXEditor,
    headingsPlugin,
    listsPlugin,
    toolbarPlugin,
    ListsToggle,
    UndoRedo,
    Separator,
    BlockTypeSelect
} from '@mdxeditor/editor'
import '@mdxeditor/editor/style.css'

export default function TextEditor() {
    return (
        <MDXEditor
            markdown="# Hello World"
            plugins={[
                headingsPlugin(),
                listsPlugin(),
                toolbarPlugin({
                    toolbarContents: () => (
                        <>
                            <UndoRedo />
                            <Separator />
                            <ListsToggle />
                            <Separator />
                            <BlockTypeSelect />
                        </>
                    )
                })
            ]}
        />
    )
}