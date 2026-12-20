import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { CheckCircle } from 'lucide-react'
import StatCard from './StatCard'

describe('StatCard', () => {
  it('renders the title correctly', () => {
    render(
      <StatCard
        title="Total Tasks"
        value={10}
        icon={CheckCircle}
        iconColor="text-blue-400"
        iconBackground="bg-blue-500/10"
      />,
    )

    expect(screen.getByText('Total Tasks')).toBeInTheDocument()
  })

  it('renders the numeric value correctly', () => {
    render(
      <StatCard
        title="Completed"
        value={5}
        icon={CheckCircle}
        iconColor="text-green-400"
        iconBackground="bg-green-500/10"
      />,
    )

    expect(screen.getByRole('heading', { level: 3 })).toHaveTextContent('5')
  })

  it('renders the task description', () => {
    render(
      <StatCard
        title="Pending"
        value={3}
        icon={CheckCircle}
        iconColor="text-yellow-400"
        iconBackground="bg-yellow-500/10"
      />,
    )

    expect(
      screen.getByText('Based on your current tasks'),
    ).toBeInTheDocument()
  })
})
