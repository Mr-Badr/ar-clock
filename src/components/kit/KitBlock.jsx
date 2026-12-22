import { isValidElement } from 'react';

import AdInArticle from '@/components/ads/AdInArticle';

import { Accordion } from './Accordion';
import { assertBlockType, assertIsland, planSections } from './block-registry';
import { Callout } from './Callout';
import { CardTable } from './CardTable';
import { Checklist } from './Checklist';
import { Compare } from './Compare';
import { FactGrid } from './FactGrid';
import { Highlight } from './Highlight';
import { IconCards } from './IconCards';
import { NextDateCard } from './NextDateCard';
import { Paragraphs } from './Paragraphs';
import { QuizBlock } from './QuizBlock';
import { ResourceList } from './ResourceList';
import { Section } from './Section';
import { StepTimeline } from './StepTimeline';
import Tabs from './Tabs.client';
import { Timeline } from './Timeline';
import { Quote, Tip } from './Tip';
import { WordCards } from './WordCards';
import WordDeck from './WordDeck.client';
import { RuleCards } from './RuleCards';
import { MoreDetails } from './MoreDetails';
import { BidiText } from './BidiText';

/**
 * Nested content for tabs / accordion / timeline details:
 * a string, string[] (paragraphs), or { blocks: [...] } / item.blocks (any kit blocks).
 */
function renderContent(source, islands, context) {
  if (!source) return null;
  if (typeof source === 'string') return <p><BidiText text={source} /></p>;
  if (Array.isArray(source)) {
    return source.filter(Boolean).map((text, index) => <p key={index}><BidiText text={text} /></p>);
  }
  if (Array.isArray(source.blocks)) {
    return source.blocks.map((block, index) => (
      <KitBlock key={index} block={block} islands={islands} context={`${context} › ${index}`} />
    ));
  }
  return null;
}

function itemContent(item, islands, context) {
  return (
    <>
      {renderContent(item.text, islands, context)}
      {item.blocks ? renderContent({ blocks: item.blocks }, islands, context) : null}
    </>
  );
}

/** Renders one data block. Throws on unknown types (see block-registry.js). */
export function KitBlock({ block, islands, context = 'page', compact = false }) {
  const type = assertBlockType(block, context);
  switch (type) {
    case 'paragraphs':
      return <Paragraphs items={block.items} compact={compact} />;
    case 'tip':
      return <Tip title={block.title} text={block.text} compact={compact} />;
    case 'quote':
      return <Quote text={block.text} cite={block.cite} />;
    case 'callout':
      return <Callout tone={block.tone} title={block.title} text={block.text} compact={compact} />;
    case 'highlight':
      return <Highlight items={block.items || (block.value ? [block] : [])} />;
    case 'cards':
      return <IconCards items={block.items} />;
    case 'timeline':
      return (
        <Timeline
          detailsLabel={block.detailsLabel}
          compact={compact}
          items={(block.items || []).map((item, index) => ({
            ...item,
            details: item?.details ? renderContent(item.details, islands, `${context} › step ${index}`) : null,
          }))}
        />
      );
    case 'steps':
      return <StepTimeline items={block.items} />;
    case 'compare':
      return <Compare items={block.items} />;
    case 'facts':
      return <FactGrid items={block.items} />;
    case 'checklist':
      return <Checklist tone={block.tone} items={block.items} />;
    case 'tabs': {
      const items = (block.items || []).filter((item) => item && item.label);
      if (!items.length) return null;
      return (
        <Tabs labels={items.map((item) => item.label)}>
          {items.map((item, index) => (
            <div key={item.label}>{itemContent(item, islands, `${context} › tab ${index}`)}</div>
          ))}
        </Tabs>
      );
    }
    case 'accordion':
      return (
        <Accordion
          exclusive={Boolean(block.exclusive)}
          name={block.name}
          items={(block.items || [])
            .filter((item) => item && item.title)
            .map((item, index) => ({ title: item.title, content: itemContent(item, islands, `${context} › item ${index}`) }))}
        />
      );
    case 'more':
      return <MoreDetails title={block.title}>{itemContent(block, islands, `${context} › more`)}</MoreDetails>;
    case 'table':
      return <CardTable columns={block.columns} rows={block.rows} caption={block.caption} />;
    case 'resources':
      return <ResourceList items={block.items} />;
    case 'nextDate':
      return <NextDateCard dates={block.dates} localZones={block.localZones} title={block.title} zoneLabel={block.zoneLabel} />;
    case 'wordList':
      return <WordCards lang={block.lang} items={block.items} speak={Boolean(block.speak)} />;
    case 'deck':
      return <WordDeck lang={block.lang} items={block.items} speak={Boolean(block.speak)} label={block.label} />;
    case 'rules':
      return <RuleCards lang={block.lang} items={block.items} />;
    case 'quiz':
      return <QuizBlock items={block.items} title={block.title} />;
    case 'island': {
      const island = assertIsland(block, islands, context);
      if (isValidElement(island)) return island;
      const Island = island;
      return <Island {...(block.props || {})} />;
    }
    default:
      return null;
  }
}

/**
 * KitSections: every section of a page with its number, alternating surface, "باختصار" line,
 * next-section teaser, and AdInArticle after sections 2 and 4 (only when a section follows).
 */
export function KitSections({ page, sections, islands }) {
  const list = Array.isArray(sections) ? sections : [];
  const plan = planSections({ ...page, sections: list });
  return list.map((section, index) => {
    const context = `${page?.path || 'page'} › section "${section?.id || index}"`;
    const blocks = Array.isArray(section?.blocks) ? section.blocks : [];
    const meta = plan[index];
    return (
      <SectionWithAd key={section?.id || index} section={section} meta={meta} app={page?.layout === 'app'}>
        {blocks.map((block, blockIndex) => (
          <KitBlock key={blockIndex} block={block} islands={islands} compact={page?.layout === 'app'} context={`${context} block ${blockIndex}`} />
        ))}
        {section?.more ? (
          <KitBlock block={{ type: 'more', ...section.more }} islands={islands} context={`${context} more`} />
        ) : null}
      </SectionWithAd>
    );
  });
}

function SectionWithAd({ section, meta, app = false, children }) {
  return (
    <>
      <Section
        id={section?.id}
        number={app || section?.number === false ? null : meta.number}
        title={section?.title}
        brief={section?.brief}
        intro={section?.intro}
        next={app || section?.teaser === false ? null : meta.next}
        compact={app}
        alt={meta.alt}
      >
        {children}
      </Section>
      {meta.adSlotId ? <AdInArticle slotId={meta.adSlotId} /> : null}
    </>
  );
}
