import { useMemo } from 'react'
import { useBoardStore } from '../store/boardStore'

function Board() {
  const activeBoardId = useBoardStore((state) => state.activeBoardId)
  const boards = useBoardStore((state) => state.boards)

  const activeBoard = boards[activeBoardId]

  const columns = useMemo(() => {
    if (!activeBoard) return []
    return activeBoard.columnOrder
      .map((columnId) => activeBoard.columns[columnId])
      .filter(Boolean)
  }, [activeBoard])

  if (!activeBoard) {
    return (
      <main className="board-page">
        <div className="empty-board">No board selected.</div>
      </main>
    )
  }

  return (
    <main className="board-page" style={{ backgroundColor: activeBoard.backgroundColor }}>
      <header className="board-header">
        <h2>{activeBoard.name}</h2>
        <span>{columns.length} columns</span>
      </header>

      <section className="columns-shell" aria-label="Board columns">
        {columns.map((column) => (
          <article key={column.id} className="column-shell">
            <h3>{column.title}</h3>
            <p>{column.cardIds.length} cards</p>
          </article>
        ))}

        <button type="button" className="add-column-shell-button">
          + Add Column
        </button>
      </section>
    </main>
  )
}

export default Board
