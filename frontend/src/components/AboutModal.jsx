import { GlassDialog, GlassDialogContent, GlassDialogTitle, GlassDialogDescription, GlassDialogFooter, GlassDialogClose } from './liquid-glass/glass-dialog';

const FEATURES = ['News & regional updates', 'Markets & economy', 'Weather & forecasts', 'Education & opportunities', 'Festivals & celebrations', 'AI insights & translation'];
export default function AboutModal({ open, onClose }) {
  return <GlassDialog open={open} onOpenChange={next => { if (!next) onClose(); }}>
    <GlassDialogContent
      tint={0.97}
      blur={24}
      dim={0.55}
      optics={{ frostMix: 1, frostEdge: 1, bendDepth: 0 }}
      className="overflow-hidden"
    >
      <GlassDialogTitle>About Bharat Monitor</GlassDialogTitle>
      <GlassDialogDescription>A considered view of India, bringing news, markets, weather and ideas into one place.</GlassDialogDescription>
      <div className="min-h-0 overflow-y-auto">
        <ul style={{ display: 'grid', gap: 12, fontSize: 13, color: 'var(--text-secondary)', listStyle: 'none' }}>
          {FEATURES.map(feature => <li key={feature} style={{ paddingBottom: 10, borderBottom: '1px solid var(--border)' }}>{feature}</li>)}
        </ul>
        <p style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 20 }}>Built with Liquid Glass UI by bilalgursen, used under the MIT license.</p>
      </div>
      <GlassDialogFooter><GlassDialogClose variant="solid" onClick={onClose}>Done</GlassDialogClose></GlassDialogFooter>
    </GlassDialogContent>
  </GlassDialog>;
}
