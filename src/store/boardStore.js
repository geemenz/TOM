import { addDays } from 'date-fns'
import { create } from 'zustand'

const PRIORITIES = ['Low', 'Medium', 'High', 'Urgent']

const createId = (prefix) => {
  const random = Math.random().toString(36).slice(2, 9)
  return `${prefix}_${Date.now()}_${random}`
}

const buildSampleCard = ({ title, description, priority, dueInDays, assignee }) => ({
  id: createId('card'),
  title,
  description,
  dueDate: addDays(new Date(), dueInDays).toISOString(),
  assignee,
  priority,
  checklist: [],
  comments: [],
  createdAt: new Date().toISOString(),
  updatedAt: new Date().toISOString(),
})

const createSeedBoard = () => {
  const backlogId = createId('column')
  const inProgressId = createId('column')
  const inReviewId = createId('column')
  const doneId = createId('column')

  return {
    id: createId('board'),
    name: 'Product Launch',
    backgroundColor: '#E8F0FE',
    columnOrder: [backlogId, inProgressId, inReviewId, doneId],
    columns: {
      [backlogId]: {
        id: backlogId,
        title: 'Backlog',
        cardIds: [],
      },
      [inProgressId]: {
        id: inProgressId,
        title: 'In Progress',
        cardIds: [],
      },
      [inReviewId]: {
        id: inReviewId,
        title: 'In Review',
        cardIds: [],
      },
      [doneId]: {
        id: doneId,
        title: 'Done',
        cardIds: [],
      },
    },
    cards: {},
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  }
}

const attachSeedCards = (board) => {
  const [backlogId, inProgressId, inReviewId, doneId] = board.columnOrder

  const cardsByColumn = {
    [backlogId]: [
      buildSampleCard({
        title: 'Define launch messaging framework',
        description: 'Draft value prop and positioning for each customer segment.',
        priority: 'High',
        dueInDays: 4,
        assignee: 'Ana Torres',
      }),
      buildSampleCard({
        title: 'Finalize influencer short list',
        description: 'Select 12 creators and align on target deliverables.',
        priority: 'Medium',
        dueInDays: 6,
        assignee: 'Marco Vega',
      }),
      buildSampleCard({
        title: 'Approve launch swag budget',
        description: 'Confirm final spend with finance and procurement.',
        priority: 'Low',
        dueInDays: 8,
        assignee: 'Irene Soto',
      }),
    ],
    [inProgressId]: [
      buildSampleCard({
        title: 'Build landing page hero variants',
        description: 'Create and QA three hero options for A/B testing.',
        priority: 'Urgent',
        dueInDays: 2,
        assignee: 'Leo Martin',
      }),
      buildSampleCard({
        title: 'Record product walkthrough demo',
        description: 'Capture and edit 90-second product walkthrough clip.',
        priority: 'High',
        dueInDays: 3,
        assignee: 'Nora Diaz',
      }),
      buildSampleCard({
        title: 'Prepare partner enablement deck',
        description: 'Update reseller deck with final product screenshots.',
        priority: 'Medium',
        dueInDays: 5,
        assignee: 'Pablo Ruiz',
      }),
    ],
    [inReviewId]: [
      buildSampleCard({
        title: 'Legal review of campaign claims',
        description: 'Validate copy claims for homepage, ads, and emails.',
        priority: 'Urgent',
        dueInDays: 1,
        assignee: 'Celia Navarro',
      }),
      buildSampleCard({
        title: 'Stakeholder sign-off on timeline',
        description: 'Get launch milestones approved by leadership team.',
        priority: 'High',
        dueInDays: 2,
        assignee: 'David Costa',
      }),
      buildSampleCard({
        title: 'Design QA for email templates',
        description: 'Review responsive behavior in major mail clients.',
        priority: 'Medium',
        dueInDays: 4,
        assignee: 'Elena Mora',
      }),
    ],
    [doneId]: [
      buildSampleCard({
        title: 'Confirm launch date with operations',
        description: 'Coordinate with support and operations readiness plan.',
        priority: 'High',
        dueInDays: -2,
        assignee: 'Hugo Paredes',
      }),
      buildSampleCard({
        title: 'Publish internal FAQ draft',
        description: 'Document expected customer questions and responses.',
        priority: 'Low',
        dueInDays: -1,
        assignee: 'Sara Lopez',
      }),
      buildSampleCard({
        title: 'Create launch war-room channel',
        description: 'Set up channel templates and incident escalation paths.',
        priority: 'Medium',
        dueInDays: -3,
        assignee: 'Marta Cano',
      }),
    ],
  }

  Object.entries(cardsByColumn).forEach(([columnId, cards]) => {
    cards.forEach((card) => {
      board.cards[card.id] = card
      board.columns[columnId].cardIds.push(card.id)
    })
  })

  return board
}

const createInitialState = () => {
  const seedBoard = attachSeedCards(createSeedBoard())
  return {
    boards: {
      [seedBoard.id]: seedBoard,
    },
    boardOrder: [seedBoard.id],
    activeBoardId: seedBoard.id,
    users: {},
    filters: {
      search: '',
      priority: 'All',
      assignee: 'All',
    },
    ui: {
      activeCardId: null,
      isCardModalOpen: false,
    },
  }
}

const reorderList = (items, fromIndex, toIndex) => {
  const next = [...items]
  const [moved] = next.splice(fromIndex, 1)
  next.splice(toIndex, 0, moved)
  return next
}

export const useBoardStore = create((set, get) => ({
  ...createInitialState(),

  createBoard: ({ name, backgroundColor }) => {
    const board = {
      id: createId('board'),
      name: name.trim(),
      backgroundColor,
      columns: {},
      columnOrder: [],
      cards: {},
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    }

    set((state) => ({
      boards: { ...state.boards, [board.id]: board },
      boardOrder: [...state.boardOrder, board.id],
      activeBoardId: board.id,
    }))

    return board.id
  },

  setActiveBoard: (boardId) => {
    if (!get().boards[boardId]) return
    set({ activeBoardId: boardId })
  },

  updateBoard: (boardId, updates) => {
    set((state) => {
      const board = state.boards[boardId]
      if (!board) return state

      return {
        boards: {
          ...state.boards,
          [boardId]: {
            ...board,
            ...updates,
            updatedAt: new Date().toISOString(),
          },
        },
      }
    })
  },

  createColumn: (title) => {
    const state = get()
    const board = state.boards[state.activeBoardId]
    if (!board) return null

    const columnId = createId('column')
    const nextColumn = { id: columnId, title: title.trim(), cardIds: [] }

    set((current) => ({
      boards: {
        ...current.boards,
        [board.id]: {
          ...board,
          columns: { ...board.columns, [columnId]: nextColumn },
          columnOrder: [...board.columnOrder, columnId],
          updatedAt: new Date().toISOString(),
        },
      },
    }))

    return columnId
  },

  updateColumn: (columnId, updates) => {
    const { activeBoardId, boards } = get()
    const board = boards[activeBoardId]
    const column = board?.columns[columnId]
    if (!board || !column) return

    set((state) => ({
      boards: {
        ...state.boards,
        [activeBoardId]: {
          ...board,
          columns: {
            ...board.columns,
            [columnId]: { ...column, ...updates },
          },
          updatedAt: new Date().toISOString(),
        },
      },
    }))
  },

  reorderColumns: (fromIndex, toIndex) => {
    const { activeBoardId, boards } = get()
    const board = boards[activeBoardId]
    if (!board) return

    set((state) => ({
      boards: {
        ...state.boards,
        [activeBoardId]: {
          ...board,
          columnOrder: reorderList(board.columnOrder, fromIndex, toIndex),
          updatedAt: new Date().toISOString(),
        },
      },
    }))
  },

  createCard: ({ columnId, title, description = '', dueDate = null, assignee = '', priority = 'Medium' }) => {
    if (!PRIORITIES.includes(priority)) return null

    const { activeBoardId, boards } = get()
    const board = boards[activeBoardId]
    const column = board?.columns[columnId]
    if (!board || !column) return null

    const cardId = createId('card')
    const now = new Date().toISOString()
    const card = {
      id: cardId,
      title: title.trim(),
      description,
      dueDate,
      assignee,
      priority,
      checklist: [],
      comments: [],
      createdAt: now,
      updatedAt: now,
    }

    set((state) => ({
      boards: {
        ...state.boards,
        [activeBoardId]: {
          ...board,
          cards: { ...board.cards, [cardId]: card },
          columns: {
            ...board.columns,
            [columnId]: {
              ...column,
              cardIds: [...column.cardIds, cardId],
            },
          },
          updatedAt: now,
        },
      },
    }))

    return cardId
  },

  updateCard: (cardId, updates) => {
    const { activeBoardId, boards } = get()
    const board = boards[activeBoardId]
    const card = board?.cards[cardId]
    if (!board || !card) return

    set((state) => ({
      boards: {
        ...state.boards,
        [activeBoardId]: {
          ...board,
          cards: {
            ...board.cards,
            [cardId]: {
              ...card,
              ...updates,
              updatedAt: new Date().toISOString(),
            },
          },
          updatedAt: new Date().toISOString(),
        },
      },
    }))
  },

  deleteCard: (cardId) => {
    const { activeBoardId, boards } = get()
    const board = boards[activeBoardId]
    const card = board?.cards[cardId]
    if (!board || !card) return

    const cards = { ...board.cards }
    delete cards[cardId]

    const columns = Object.fromEntries(
      Object.entries(board.columns).map(([columnId, column]) => [
        columnId,
        {
          ...column,
          cardIds: column.cardIds.filter((id) => id !== cardId),
        },
      ]),
    )

    set((state) => ({
      boards: {
        ...state.boards,
        [activeBoardId]: {
          ...board,
          cards,
          columns,
          updatedAt: new Date().toISOString(),
        },
      },
      ui: {
        ...state.ui,
        activeCardId: state.ui.activeCardId === cardId ? null : state.ui.activeCardId,
        isCardModalOpen: state.ui.activeCardId === cardId ? false : state.ui.isCardModalOpen,
      },
    }))
  },

  moveCard: ({ sourceColumnId, destinationColumnId, sourceIndex, destinationIndex }) => {
    const { activeBoardId, boards } = get()
    const board = boards[activeBoardId]
    const sourceColumn = board?.columns[sourceColumnId]
    const destinationColumn = board?.columns[destinationColumnId]
    if (!board || !sourceColumn || !destinationColumn) return

    const sourceCardIds = [...sourceColumn.cardIds]
    const [movedCardId] = sourceCardIds.splice(sourceIndex, 1)
    if (!movedCardId) return

    if (sourceColumnId === destinationColumnId) {
      sourceCardIds.splice(destinationIndex, 0, movedCardId)
      set((state) => ({
        boards: {
          ...state.boards,
          [activeBoardId]: {
            ...board,
            columns: {
              ...board.columns,
              [sourceColumnId]: {
                ...sourceColumn,
                cardIds: sourceCardIds,
              },
            },
            updatedAt: new Date().toISOString(),
          },
        },
      }))
      return
    }

    const destinationCardIds = [...destinationColumn.cardIds]
    destinationCardIds.splice(destinationIndex, 0, movedCardId)

    set((state) => ({
      boards: {
        ...state.boards,
        [activeBoardId]: {
          ...board,
          columns: {
            ...board.columns,
            [sourceColumnId]: {
              ...sourceColumn,
              cardIds: sourceCardIds,
            },
            [destinationColumnId]: {
              ...destinationColumn,
              cardIds: destinationCardIds,
            },
          },
          updatedAt: new Date().toISOString(),
        },
      },
    }))
  },

  addChecklistItem: (cardId, text) => {
    const { activeBoardId, boards } = get()
    const board = boards[activeBoardId]
    const card = board?.cards[cardId]
    if (!board || !card) return null

    const item = { id: createId('item'), text, completed: false }

    set((state) => ({
      boards: {
        ...state.boards,
        [activeBoardId]: {
          ...board,
          cards: {
            ...board.cards,
            [cardId]: {
              ...card,
              checklist: [...card.checklist, item],
              updatedAt: new Date().toISOString(),
            },
          },
          updatedAt: new Date().toISOString(),
        },
      },
    }))

    return item.id
  },

  toggleChecklistItem: (cardId, itemId) => {
    const { activeBoardId, boards } = get()
    const board = boards[activeBoardId]
    const card = board?.cards[cardId]
    if (!board || !card) return

    set((state) => ({
      boards: {
        ...state.boards,
        [activeBoardId]: {
          ...board,
          cards: {
            ...board.cards,
            [cardId]: {
              ...card,
              checklist: card.checklist.map((item) =>
                item.id === itemId ? { ...item, completed: !item.completed } : item,
              ),
              updatedAt: new Date().toISOString(),
            },
          },
          updatedAt: new Date().toISOString(),
        },
      },
    }))
  },

  deleteChecklistItem: (cardId, itemId) => {
    const { activeBoardId, boards } = get()
    const board = boards[activeBoardId]
    const card = board?.cards[cardId]
    if (!board || !card) return

    set((state) => ({
      boards: {
        ...state.boards,
        [activeBoardId]: {
          ...board,
          cards: {
            ...board.cards,
            [cardId]: {
              ...card,
              checklist: card.checklist.filter((item) => item.id !== itemId),
              updatedAt: new Date().toISOString(),
            },
          },
          updatedAt: new Date().toISOString(),
        },
      },
    }))
  },

  addComment: (cardId, text, author = 'System') => {
    const { activeBoardId, boards } = get()
    const board = boards[activeBoardId]
    const card = board?.cards[cardId]
    if (!board || !card || !text.trim()) return null

    const comment = {
      id: createId('comment'),
      text: text.trim(),
      author,
      createdAt: new Date().toISOString(),
    }

    set((state) => ({
      boards: {
        ...state.boards,
        [activeBoardId]: {
          ...board,
          cards: {
            ...board.cards,
            [cardId]: {
              ...card,
              comments: [...card.comments, comment],
              updatedAt: new Date().toISOString(),
            },
          },
          updatedAt: new Date().toISOString(),
        },
      },
    }))

    return comment.id
  },

  setCardModalOpen: (isOpen, cardId = null) => {
    set((state) => ({
      ui: {
        ...state.ui,
        isCardModalOpen: isOpen,
        activeCardId: isOpen ? cardId : null,
      },
    }))
  },

  setSearch: (search) => {
    set((state) => ({ filters: { ...state.filters, search } }))
  },

  setPriorityFilter: (priority) => {
    set((state) => ({ filters: { ...state.filters, priority } }))
  },

  setAssigneeFilter: (assignee) => {
    set((state) => ({ filters: { ...state.filters, assignee } }))
  },

  resetFilters: () => {
    set((state) => ({
      filters: {
        ...state.filters,
        search: '',
        priority: 'All',
        assignee: 'All',
      },
    }))
  },
}))
