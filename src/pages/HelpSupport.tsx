import { useState } from 'react'
import {
  CircleHelp,
  ChevronDown,
  CheckSquare,
  CalendarDays,
  Settings,
  ShieldCheck,
  Search,
  ArrowRight,
} from 'lucide-react'
import { Link } from 'react-router-dom'
import Card from '../components/ui/Card'

const faqs = [
  {
    question: 'How do I create a new task?',
    answer:
      'Open My Tasks from the sidebar and select Add Task. Enter a title, choose a category and priority, set a due date if needed, and create your task.',
  },
  {
    question: 'How can I update a task?',
    answer:
      'Go to My Tasks, find the task you want to change, and use its edit option. You can update its title, category, priority, status, and due date.',
  },
  {
    question: 'How do I organize my tasks?',
    answer:
      'Use categories such as Development, Learning, Design, Documentation, Personal, and Testing. You can also filter tasks by status and priority.',
  },
  {
    question: 'How does the calendar work?',
    answer:
      'Open Calendar to view tasks by their due dates. Add due dates to your tasks to keep your schedule organized.',
  },
  {
    question: 'How can I change my password?',
    answer:
      'Open Settings and select Account Security. From there, you can change your password and review your active sessions.',
  },
  {
    question: 'How do I manage my account?',
    answer:
      'Open Settings to view your account information and preferences. Account Settings provides your registered personal information.',
  },
  {
    question: 'What happens when I log out?',
    answer:
      'Logging out ends your current authenticated session. You will be redirected to the welcome page and can sign in again whenever you need.',
  },
]

const quickLinks = [
  {
    title: 'Manage Tasks',
    description: 'Create, update, filter, and organize tasks.',
    path: '/tasks',
    icon: CheckSquare,
  },
  {
    title: 'Calendar',
    description: 'Keep track of your task deadlines.',
    path: '/calendar',
    icon: CalendarDays,
  },
  {
    title: 'Account Settings',
    description: 'Review your profile and preferences.',
    path: '/settings',
    icon: Settings,
  },
  {
    title: 'Account Security',
    description: 'Manage your password and sessions.',
    path: '/security',
    icon: ShieldCheck,
  },
]

function HelpSupport() {
  const [openFaq, setOpenFaq] = useState<number | null>(0)
  const [search, setSearch] = useState('')

  const filteredFaqs = faqs.filter(
    (faq) =>
      faq.question.toLowerCase().includes(search.toLowerCase()) ||
      faq.answer.toLowerCase().includes(search.toLowerCase()),
  )

  return (
    <div className="space-y-8">
      <div>
        <div className="mb-3 flex items-center gap-3">
          <div className="rounded-xl bg-blue-600/15 p-3 text-blue-400">
            <CircleHelp size={26} />
          </div>
          <div>
            <h2 className="text-2xl font-bold text-white">Help & Support</h2>
            <p className="mt-1 text-sm text-slate-400">
              Find answers and learn how to use DevFlow.
            </p>
          </div>
        </div>
      </div>

      <Card
        title="How can we help?"
        description="Search frequently asked questions to find the help you need."
      >
        <div className="relative">
          <Search
            size={19}
            className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500"
          />
          <input
            type="search"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search help articles..."
            aria-label="Search help articles"
            className="w-full rounded-lg border border-slate-700 bg-slate-900 py-3 pl-11 pr-4 text-sm text-white outline-none transition placeholder:text-slate-500 focus:border-blue-500"
          />
        </div>
      </Card>

      <Card
        title="Frequently Asked Questions"
        description="Quick answers to common questions about DevFlow."
      >
        <div className="divide-y divide-slate-800">
          {filteredFaqs.map((faq, index) => {
            const isOpen = openFaq === index

            return (
              <div key={faq.question} className="py-4 first:pt-0 last:pb-0">
                <button
                  type="button"
                  onClick={() => setOpenFaq(isOpen ? null : index)}
                  aria-expanded={isOpen}
                  className="flex w-full items-center justify-between gap-4 text-left"
                >
                  <span className="text-sm font-medium text-white">
                    {faq.question}
                  </span>
                  <ChevronDown
                    size={18}
                    className={`shrink-0 text-slate-400 transition-transform ${
                      isOpen ? 'rotate-180' : ''
                    }`}
                  />
                </button>

                {isOpen && (
                  <p className="mt-3 pr-6 text-sm leading-6 text-slate-400">
                    {faq.answer}
                  </p>
                )}
              </div>
            )
          })}

          {filteredFaqs.length === 0 && (
            <p className="py-6 text-center text-sm text-slate-400">
              No matching help articles found. Try another search.
            </p>
          )}
        </div>
      </Card>

      <Card
        title="Explore DevFlow"
        description="Go directly to the section where you need help."
      >
        <div className="grid gap-3 sm:grid-cols-2">
          {quickLinks.map(({ title, description, path, icon: Icon }) => (
            <Link
              key={path}
              to={path}
              className="flex items-center justify-between gap-3 rounded-lg border border-slate-700 bg-slate-900/50 p-4 transition hover:border-blue-500"
            >
              <div className="flex items-center gap-3">
                <Icon size={21} className="shrink-0 text-blue-400" />
                <div>
                  <p className="text-sm font-medium text-white">{title}</p>
                  <p className="mt-1 text-xs text-slate-500">{description}</p>
                </div>
              </div>
              <ArrowRight size={17} className="shrink-0 text-slate-500" />
            </Link>
          ))}
        </div>
      </Card>

      <div className="rounded-xl border border-blue-500/20 bg-blue-500/5 p-5">
        <div className="flex items-start gap-3">
          <CircleHelp size={22} className="mt-0.5 shrink-0 text-blue-400" />
          <div>
            <h3 className="font-semibold text-white">Still need help?</h3>
            <p className="mt-1 text-sm leading-6 text-slate-400">
              If you cannot find an answer, check the relevant section above.
              Dedicated support contact details can be added here when available.
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}

export default HelpSupport
