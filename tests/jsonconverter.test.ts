import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import { mdToJson, parseInline } from '../src/Utlis/jsonconverter.ts'

const text = (value: string) => ({ type: 'text', value })

describe('parseInline', () => {
  it('returns plain text unchanged', () => {
    assert.deepEqual(parseInline('hello world'), [text('hello world')])
  })

  it('returns nothing for an empty string', () => {
    assert.deepEqual(parseInline(''), [])
  })

  it('parses bold, italic and code', () => {
    assert.deepEqual(parseInline('a **b** *c* `d`'), [
      text('a '),
      { type: 'strong', children: [text('b')] },
      text(' '),
      { type: 'em', children: [text('c')] },
      text(' '),
      { type: 'code', value: 'd' },
    ])
  })

  it('supports __bold__ and _italic_ syntax', () => {
    assert.deepEqual(parseInline('__b__ _i_'), [
      { type: 'strong', children: [text('b')] },
      text(' '),
      { type: 'em', children: [text('i')] },
    ])
  })

  it('does not treat snake_case as italic', () => {
    assert.deepEqual(parseInline('my_var_name'), [text('my_var_name')])
  })

  it('parses links and images', () => {
    assert.deepEqual(parseInline('[a](http://x) ![alt](img.png)'), [
      { type: 'link', href: 'http://x', children: [text('a')] },
      text(' '),
      { type: 'image', alt: 'alt', src: 'img.png' },
    ])
  })

  it('nests formatting inside links and bold', () => {
    assert.deepEqual(parseInline('**a *b* c**'), [
      { type: 'strong', children: [text('a '), { type: 'em', children: [text('b')] }, text(' c')] },
    ])
  })

  it('leaves markup inside inline code alone', () => {
    assert.deepEqual(parseInline('`**x**`'), [{ type: 'code', value: '**x**' }])
  })

  it('treats unmatched markers as text', () => {
    assert.deepEqual(parseInline('2 * 3 and **open'), [text('2 * 3 and **open')])
  })
})

describe('mdToJson', () => {
  it('returns [] for empty / whitespace input', () => {
    assert.deepEqual(mdToJson(''), [])
    assert.deepEqual(mdToJson('  \n\n \n'), [])
  })

  it('parses headings of each depth', () => {
    for (let d = 1; d <= 6; d++) {
      assert.deepEqual(mdToJson(`${'#'.repeat(d)} Title`), [
        { type: 'heading', depth: d, children: [text('Title')] },
      ])
    }
  })

  it('treats 7 hashes and "#tag" as paragraphs', () => {
    assert.equal(mdToJson('####### x')[0].type, 'paragraph')
    assert.equal(mdToJson('#tag')[0].type, 'paragraph')
  })

  it('strips closing hashes from headings', () => {
    assert.deepEqual(mdToJson('## Hi ##'), [{ type: 'heading', depth: 2, children: [text('Hi')] }])
  })

  it('joins consecutive lines into one paragraph', () => {
    assert.deepEqual(mdToJson('one\ntwo'), [{ type: 'paragraph', children: [text('one two')] }])
  })

  it('splits paragraphs on blank lines', () => {
    assert.equal(mdToJson('a\n\nb').length, 2)
  })

  it('handles CRLF line endings', () => {
    assert.deepEqual(mdToJson('# A\r\n\r\nb'), [
      { type: 'heading', depth: 1, children: [text('A')] },
      { type: 'paragraph', children: [text('b')] },
    ])
  })

  it('parses horizontal rules', () => {
    for (const hr of ['---', '***', '___', '-----']) {
      assert.deepEqual(mdToJson(hr), [{ type: 'hr' }])
    }
  })

  it('parses unordered lists with every marker', () => {
    assert.deepEqual(mdToJson('- a\n* b\n+ c'), [
      { type: 'list', ordered: false, items: [[text('a')], [text('b')], [text('c')]] },
    ])
  })

  it('parses ordered lists', () => {
    assert.deepEqual(mdToJson('1. a\n2. b'), [
      { type: 'list', ordered: true, items: [[text('a')], [text('b')]] },
    ])
  })

  it('splits ordered and unordered lists into separate blocks', () => {
    const blocks = mdToJson('- a\n1. b')
    assert.deepEqual(blocks.map((b) => b.type === 'list' && b.ordered), [false, true])
  })

  it('parses inline formatting inside list items', () => {
    const [list] = mdToJson('- **a**')
    assert.equal(list.type, 'list')
    assert.deepEqual(list.type === 'list' && list.items[0], [{ type: 'strong', children: [text('a')] }])
  })

  it('parses fenced code with and without a language', () => {
    assert.deepEqual(mdToJson('```js\nlet a\n  b\n```'), [{ type: 'code', lang: 'js', value: 'let a\n  b' }])
    assert.deepEqual(mdToJson('```\nx\n```'), [{ type: 'code', lang: null, value: 'x' }])
  })

  it('does not parse markdown inside code fences', () => {
    assert.deepEqual(mdToJson('```\n# not a heading\n- nor a list\n```'), [
      { type: 'code', lang: null, value: '# not a heading\n- nor a list' },
    ])
  })

  it('treats an unclosed fence as code to the end of the input', () => {
    assert.deepEqual(mdToJson('```py\nx = 1'), [{ type: 'code', lang: 'py', value: 'x = 1' }])
  })

  it('parses blockquotes, including nested content', () => {
    assert.deepEqual(mdToJson('> # T\n> body'), [
      {
        type: 'blockquote',
        children: [
          { type: 'heading', depth: 1, children: [text('T')] },
          { type: 'paragraph', children: [text('body')] },
        ],
      },
    ])
  })

  it('ends a paragraph when a block starts on the next line', () => {
    assert.deepEqual(mdToJson('text\n# H\n- l').map((b) => b.type), ['paragraph', 'heading', 'list'])
  })

  it('terminates on a fence line with extra info (regression: infinite loop)', () => {
    const blocks = mdToJson('```js title\nz')
    assert.ok(blocks.length > 0)
  })

  it('parses a realistic document in order', () => {
    const md = '# Reset password\n\nSteps:\n\n1. Open **Settings**\n2. Click `Reset`\n\n> Contact IT if stuck.\n\n---\n\n```bash\nnpm run reset\n```'
    assert.deepEqual(mdToJson(md).map((b) => b.type), [
      'heading', 'paragraph', 'list', 'blockquote', 'hr', 'code',
    ])
  })
})
