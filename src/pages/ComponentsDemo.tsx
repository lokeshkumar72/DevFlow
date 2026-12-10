import { useState } from 'react'
import { CheckCircle2 } from 'lucide-react'
import Button from '../components/ui/Button'
import Input from '../components/ui/Input'
import Card from '../components/ui/Card'
import Modal from '../components/ui/Modal'
import Dropdown from '../components/ui/Dropdown'

function ComponentsDemo() {
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [name, setName] = useState('')
  const [selectedOption, setSelectedOption] = useState('')

  return (
    <div className="mx-auto max-w-5xl space-y-8">
      <div>
        <h2 className="text-2xl font-bold text-white">
          UI Components
        </h2>
        <p className="mt-1 text-sm text-slate-400">
          Preview and test reusable DevFlow components.
        </p>
      </div>

      <Card title="Buttons" description="Different button variants and sizes.">
        <div className="flex flex-wrap gap-3">
          <Button>Primary</Button>
          <Button variant="secondary">Secondary</Button>
          <Button variant="danger">Danger</Button>
          <Button variant="outline">Outline</Button>
          <Button size="sm">Small</Button>
          <Button size="lg">Large</Button>
        </div>
      </Card>

      <Card title="Input" description="Reusable input with label and helper text.">
        <div className="max-w-md space-y-3">
          <Input
            label="Your Name"
            placeholder="Enter your name"
            value={name}
            onChange={(event) => setName(event.target.value)}
            helperText="This is a reusable input component."
          />
          <p className="text-sm text-slate-400">
            Entered name: {name || 'Nothing entered yet'}
          </p>
        </div>
      </Card>

      <Card title="Modal" description="Click the button to open a popup.">
        <Button onClick={() => setIsModalOpen(true)}>
          Open Modal
        </Button>
      </Card>

      <Card title="Dropdown" description="Select an option from the menu.">
        <div className="space-y-3">
          <Dropdown
            label="Choose an option"
            items={[
              { label: 'Development', value: 'development' },
              { label: 'Design', value: 'design' },
              { label: 'Learning', value: 'learning' },
            ]}
            onSelect={setSelectedOption}
          />
          <p className="text-sm text-slate-400">
            Selected: {selectedOption || 'No option selected'}
          </p>
        </div>
      </Card>

      <Card
        title="Card"
        description="Reusable content container."
        footer={
          <div className="flex items-center gap-2 text-sm text-emerald-400">
            <CheckCircle2 size={16} />
            Card component working
          </div>
        }
      >
        <p className="text-sm text-slate-300">
          This content is rendered inside the reusable Card component.
        </p>
      </Card>

      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title="Welcome to DevFlow"
      >
        <p className="text-sm text-slate-300">
          Your reusable Modal component is working successfully!
        </p>

        <div className="mt-6 flex justify-end">
          <Button onClick={() => setIsModalOpen(false)}>
            Close Modal
          </Button>
        </div>
      </Modal>
    </div>
  )
}

export default ComponentsDemo
