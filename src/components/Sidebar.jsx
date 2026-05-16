import { useMemo, useState } from 'react'
import { useBoardStore } from '../store/boardStore'

const BOARD_COLORS = ['#E8F0FE', '#E3FCEF', '#FFF4E5', '#F4F0FF', '#FFEDEB']

function Sidebar() {
  const boards = useBoardStore((state) => state.boards)
  const boardOrder = useBoardStore((state) => state.boardOrder)
  const activeBoardId = useBoardStore((state) => state.activeBoardId)
  const createBoard = useBoardStore((state) => state.createBoard)
  const setActiveBoard = useBoardStore((state) => state.setActiveBoard)

  const [name, setName] = useState('')
  const [color, setColor] = useState(BOARD_COLORS[0])

  const boardList = useMemo(
    () => boardOrder.map((boardId) => boards[boardId]).filter(Boolean),
    [boardOrder, boards],
  )

  const handleCreateBoard = (event) => {
    event.preventDefault()
    const cleanName = name.trim()
    if (!cleanName) return

    createBoard({
      name: cleanName,
      backgroundColor: color,
    })

    setName('')
  }

  return (
    <aside className="sidebar">
      <div>
        <h1 className="sidebar-title">Boards</h1>
        <ul className="board-list">
          {boardList.map((board) => {
            const isActive = board.id === activeBoardId

            return (
              <li key={board.id}>
                <button
                  type="button"
                  className={`board-list-button${isActive ? ' active' : ''}`}
                  onClick={() => setActiveBoard(board.id)}
                >
                  <span
                    className="board-color-dot"
                    style={{ backgroundColor: board.backgroundColor }}
                  />
                  <span>{board.name}</span>
                </button>
              </li>
            )
          })}
        </ul>
      </div>

      <form className="create-board-form" onSubmit={handleCreateBoard}>
        <label htmlFor="board-name">Create board</label>
        <input
          id="board-name"
          type="text"
          value={name}
          onChange={(event) => setName(event.target.value)}
          placeholder="Board name"
          maxLength={48}
        />
        <div className="color-options" role="radiogroup" aria-label="Board color">
          {BOARD_COLORS.map((option) => {
            const checked = option === color
            return (
              <button
                key={option}
                type="button"
                className={`color-option${checked ? ' checked' : ''}`}
                style={{ backgroundColor: option }}
                aria-pressed={checked}
                onClick={() => setColor(option)}
              />
            )
          })}
        </div>
        <button type="submit" className="primary-button">
          Add Board
        </button>
      </form>
    </aside>
  )
}

export default Sidebar
