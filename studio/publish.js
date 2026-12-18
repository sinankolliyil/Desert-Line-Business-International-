import { useToast } from '@sanity/ui'
import { useDocumentPane } from 'sanity/structure'

// With a field error, Sanity greys out Publish. This keeps it clickable:
// a click says what is wrong and jumps to the first such field.
export function jumpToError(publish) {
  const Publish = (props) => {
    const result = publish(props)
    const { validation, onFocus, onPathOpen } = useDocumentPane()
    const toast = useToast()
    const errors = validation.filter((v) => v.level === 'error')
    if (!result || !errors.length || !(props.draft || props.version)) return result
    return {
      ...result,
      disabled: false,
      title: 'Some fields need fixing. Click to go to the first one.',
      onHandle: () => {
        onPathOpen(errors[0].path)
        onFocus(errors[0].path)
        toast.push({
          status: 'error',
          title: errors.length === 1 ? 'Fix 1 field before publishing' : `Fix ${errors.length} fields before publishing`,
          description: errors.map((e) => e.message).join(' • '),
          duration: 8000,
        })
      },
    }
  }
  Publish.action = publish.action
  return Publish
}
