import { useEffect, useState } from 'react';
import {
  DragDropContext,
  Draggable,
  Droppable,
  type DraggableProvided,
  type DropResult,
} from '@hello-pangea/dnd';
import { ALL_GAME_MODES, GAME_MODE_LABELS, type GameMode } from '../types';

interface Props {
  modes: GameMode[];
  editable: boolean;
  onChange: (modes: GameMode[]) => void;
}

export function ModeSelector({ modes, editable, onChange }: Props) {
  // Estado local otimista: a ordem "real" vive no Firestore, mas esperar o
  // round-trip pra refletir o drop faz o item visualmente voltar pro lugar
  // antigo por um instante. Atualizamos aqui na hora e sincronizamos quando
  // o valor do servidor chegar (ou quando outro jogador mudar algo).
  const [localModes, setLocalModes] = useState(modes);

  useEffect(() => {
    setLocalModes(modes);
  }, [modes]);

  function toggleMode(mode: GameMode, checked: boolean) {
    const next = checked ? [...localModes, mode] : localModes.filter((m) => m !== mode);
    setLocalModes(next);
    onChange(next);
  }

  function handleDragEnd(result: DropResult) {
    if (!result.destination) return;
    const next = [...localModes];
    const [moved] = next.splice(result.source.index, 1);
    next.splice(result.destination.index, 0, moved);
    setLocalModes(next);
    onChange(next);
  }

  // Extraído porque tanto a linha "normal" quanto o clone arrastado
  // (renderClone, ver comentário no Droppable abaixo) precisam do mesmo visual.
  function renderRow(dragProvided: DraggableProvided, isDragging: boolean, mode: GameMode, index: number) {
    return (
      <div
        ref={dragProvided.innerRef}
        {...dragProvided.draggableProps}
        {...dragProvided.dragHandleProps}
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: 12,
          minHeight: 48,
          padding: '10px 14px',
          borderRadius: 12,
          border: '1px solid var(--surface-border)',
          background: isDragging ? 'var(--surface-strong)' : 'var(--surface)',
          boxShadow: isDragging ? '0 8px 20px var(--shadow)' : 'none',
          ...dragProvided.draggableProps.style,
        }}
      >
        <span className="pill pill-accent">{index + 1}</span>
        {GAME_MODE_LABELS[mode]}
        {editable && (
          <span aria-hidden style={{ marginLeft: 'auto', fontSize: 20, padding: 4, color: 'var(--text-muted)' }}>
            ⠿
          </span>
        )}
      </div>
    );
  }

  return (
    <div className="stack">
      <div>
        <p style={{ fontWeight: 700, marginBottom: 8 }}>Modos de jogo</p>
        <div className="stack" style={{ gap: 8 }}>
          {ALL_GAME_MODES.map((mode) => (
            <label
              key={mode}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 12,
                minHeight: 48,
                padding: '10px 14px',
                borderRadius: 12,
                border: '1px solid var(--surface-border)',
                background: 'var(--surface)',
                opacity: editable ? 1 : 0.75,
              }}
            >
              <input
                type="checkbox"
                checked={localModes.includes(mode)}
                disabled={!editable}
                onChange={(e) => toggleMode(mode, e.target.checked)}
                style={{ width: 20, height: 20, flexShrink: 0 }}
              />
              {GAME_MODE_LABELS[mode]}
            </label>
          ))}
        </div>
      </div>

      {localModes.length > 0 && (
        <div>
          <p style={{ fontWeight: 700, marginBottom: 8 }}>
            Ordem das rodadas {editable && <span className="muted">(arraste para reordenar)</span>}
          </p>
          <DragDropContext onDragEnd={handleDragEnd}>
            <Droppable
              droppableId="modes-order"
              isDropDisabled={!editable}
              renderClone={(dragProvided, _snapshot, rubric) =>
                renderRow(dragProvided, true, localModes[rubric.source.index], rubric.source.index)
              }
            >
              {(provided) => (
                <div ref={provided.innerRef} {...provided.droppableProps} className="stack" style={{ gap: 8 }}>
                  {localModes.map((mode, index) => (
                    <Draggable key={mode} draggableId={mode} index={index} isDragDisabled={!editable}>
                      {(dragProvided, snapshot) =>
                        // Enquanto está sendo arrastado, quem aparece de verdade é o
                        // clone acima (renderizado num portal fora do .card). Sem o
                        // portal, o item ficava preso ao containing block criado pelo
                        // backdrop-filter do .card e se desalinhava do cursor ao
                        // arrastar (chegava a "pular" mais de 190px de distância do
                        // ponto clicado).
                        snapshot.isDragging ? (
                          <div
                            ref={dragProvided.innerRef}
                            {...dragProvided.draggableProps}
                            style={{ ...dragProvided.draggableProps.style, visibility: 'hidden' }}
                          />
                        ) : (
                          renderRow(dragProvided, false, mode, index)
                        )
                      }
                    </Draggable>
                  ))}
                  {provided.placeholder}
                </div>
              )}
            </Droppable>
          </DragDropContext>
        </div>
      )}
    </div>
  );
}
