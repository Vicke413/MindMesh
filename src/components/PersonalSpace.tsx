import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { 
  Heart, 
  Phone, 
  Mail, 
  Plus, 
  Edit3, 
  Trash2, 
  Music, 
  Shield, 
  MapPin, 
  Pill,
  AlertTriangle,
  Save,
  User,
  Clock,
  Bell,
  Volume2,
  TestTube
} from 'lucide-react';
import { User as UserType, EmergencyContact, PersonalSpace as PersonalSpaceType } from '../types';
import { EmailTestPanel } from './EmailTestPanel';
import toast from 'react-hot-toast';

interface PersonalSpaceProps {
  user: UserType;
  updateUser: (user: UserType) => void;
}

export const PersonalSpace: React.FC<PersonalSpaceProps> = ({ user, updateUser }) => {
  const [activeTab, setActiveTab] = useState<'contacts' | 'music' | 'comfort' | 'crisis' | 'testing'>('contacts');
  const [isEditing, setIsEditing] = useState(false);
  const [editingContact, setEditingContact] = useState<EmergencyContact | null>(null);
  const [showAddContact, setShowAddContact] = useState(false);

  // Initialize personal space if it doesn't exist
  const personalSpace: PersonalSpaceType = user.personalSpace || {
    id: Math.random().toString(36).substr(2, 9),
    userId: user.id,
    emergencyContacts: [],
    favoriteMusic: {
      customSongs: []
    },
    comfortItems: [],
    safeSpaces: [],
    copingStrategies: [],
    personalNotes: '',
    crisisPreferences: {
      autoNotifyContacts: true,
      shareLocation: false,
      medications: [],
      allergies: []
    }
  };

  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    email: '',
    relationship: '',
    isPrimary: false,
    notificationPreferences: {
      sms: true,
      email: false,
      call: false
    },
    timeZone: '',
    notes: ''
  });

  const handleSaveContact = () => {
    if (!formData.name || !formData.phone) {
      toast.error('Name and phone number are required');
      return;
    }

    const newContact: EmergencyContact = {
      id: editingContact?.id || Math.random().toString(36).substr(2, 9),
      ...formData
    };

    const updatedContacts = editingContact
      ? personalSpace.emergencyContacts.map(c => c.id === editingContact.id ? newContact : c)
      : [...personalSpace.emergencyContacts, newContact];

    const updatedUser = {
      ...user,
      personalSpace: {
        ...personalSpace,
        emergencyContacts: updatedContacts
      }
    };

    updateUser(updatedUser);
    setShowAddContact(false);
    setEditingContact(null);
    setFormData({
      name: '',
      phone: '',
      email: '',
      relationship: '',
      isPrimary: false,
      notificationPreferences: {
        sms: true,
        email: false,
        call: false
      },
      timeZone: '',
      notes: ''
    });

    toast.success(editingContact ? 'Contact updated!' : 'Contact added!');
  };

  const handleDeleteContact = (contactId: string) => {
    const updatedContacts = personalSpace.emergencyContacts.filter(c => c.id !== contactId);
    const updatedUser = {
      ...user,
      personalSpace: {
        ...personalSpace,
        emergencyContacts: updatedContacts
      }
    };
    updateUser(updatedUser);
    toast.success('Contact removed');
  };

  const handleEditContact = (contact: EmergencyContact) => {
    setEditingContact(contact);
    setFormData(contact);
    setShowAddContact(true);
  };

  const TabButton = ({ id, label, icon: Icon, isActive }: any) => (
    <button
      onClick={() => setActiveTab(id)}
      className={`flex items-center space-x-2 px-4 py-2 rounded-lg transition-colors ${
        isActive 
          ? 'bg-indigo-100 text-indigo-700' 
          : 'text-gray-600 hover:text-gray-900 hover:bg-gray-50'
      }`}
    >
      <Icon className="w-4 h-4" />
      <span>{label}</span>
    </button>
  );

  const ContactCard = ({ contact }: { contact: EmergencyContact }) => (
    <div className="bg-white rounded-xl p-4 shadow-sm border border-gray-100">
      <div className="flex items-start justify-between">
        <div className="flex items-start space-x-3">
          <div className={`w-10 h-10 rounded-full flex items-center justify-center ${
            contact.isPrimary ? 'bg-red-100 text-red-600' : 'bg-gray-100 text-gray-600'
          }`}>
            <User className="w-5 h-5" />
          </div>
          <div className="flex-1">
            <div className="flex items-center space-x-2">
              <h4 className="font-semibold text-gray-900">{contact.name}</h4>
              {contact.isPrimary && (
                <span className="px-2 py-1 bg-red-100 text-red-700 text-xs rounded-full">
                  Primary
                </span>
              )}
            </div>
            <p className="text-sm text-gray-600 capitalize">{contact.relationship}</p>
            <div className="mt-2 space-y-1">
              <div className="flex items-center space-x-2 text-sm text-gray-600">
                <Phone className="w-3 h-3" />
                <span>{contact.phone}</span>
              </div>
              {contact.email && (
                <div className="flex items-center space-x-2 text-sm text-gray-600">
                  <Mail className="w-3 h-3" />
                  <span>{contact.email}</span>
                </div>
              )}
            </div>
            <div className="mt-2 flex items-center space-x-3 text-xs text-gray-500">
              {contact.notificationPreferences.sms && (
                <span className="flex items-center space-x-1">
                  <Phone className="w-3 h-3" />
                  <span>SMS</span>
                </span>
              )}
              {contact.notificationPreferences.email && (
                <span className="flex items-center space-x-1">
                  <Mail className="w-3 h-3" />
                  <span>Email</span>
                </span>
              )}
              {contact.notificationPreferences.call && (
                <span className="flex items-center space-x-1">
                  <Volume2 className="w-3 h-3" />
                  <span>Call</span>
                </span>
              )}
            </div>
          </div>
        </div>
        <div className="flex items-center space-x-2">
          <button
            onClick={() => handleEditContact(contact)}
            className="p-1 text-gray-400 hover:text-gray-600 transition-colors"
          >
            <Edit3 className="w-4 h-4" />
          </button>
          <button
            onClick={() => handleDeleteContact(contact.id)}
            className="p-1 text-gray-400 hover:text-red-600 transition-colors"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <div className="max-w-6xl mx-auto space-y-8">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-center space-y-4"
      >
        <div className="inline-flex items-center justify-center w-16 h-16 bg-gradient-to-br from-pink-500 to-rose-500 rounded-full mb-4">
          <Heart className="w-8 h-8 text-white" />
        </div>
        <h1 className="text-3xl font-bold text-gray-900">Your Personal Space</h1>
        <p className="text-lg text-gray-600">
          Manage your emergency contacts, comfort items, and crisis preferences
        </p>
      </motion.div>

      {/* Tabs */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="flex flex-wrap justify-center gap-2 bg-white rounded-xl p-2 shadow-sm border border-gray-100"
      >
        <TabButton
          id="contacts"
          label="Emergency Contacts"
          icon={Phone}
          isActive={activeTab === 'contacts'}
        />
        <TabButton
          id="music"
          label="Comfort Music"
          icon={Music}
          isActive={activeTab === 'music'}
        />
        <TabButton
          id="comfort"
          label="Comfort Items"
          icon={Heart}
          isActive={activeTab === 'comfort'}
        />
        <TabButton
          id="crisis"
          label="Crisis Settings"
          icon={Shield}
          isActive={activeTab === 'crisis'}
        />
        <TabButton
          id="testing"
          label="System Testing"
          icon={TestTube}
          isActive={activeTab === 'testing'}
        />
      </motion.div>

      {/* Tab Content */}
      <motion.div
        key={activeTab}
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        className="bg-white rounded-2xl p-6 shadow-lg border border-gray-100"
      >
        {activeTab === 'testing' && (
          <div className="space-y-6">
            <div>
              <h3 className="text-xl font-semibold text-gray-900">System Testing</h3>
              <p className="text-gray-600">Test emergency notification systems to ensure they work properly</p>
            </div>

            <EmailTestPanel />

            <div className="bg-blue-50 border border-blue-200 rounded-xl p-4">
              <div className="flex items-start space-x-3">
                <TestTube className="w-5 h-5 text-blue-600 mt-0.5" />
                <div>
                  <h4 className="font-medium text-blue-800">How to Test Crisis Detection</h4>
                  <div className="text-sm text-blue-700 mt-2 space-y-1">
                    <p>1. Go to the Chat tab</p>
                    <p>2. Type crisis-related messages like:</p>
                    <ul className="list-disc list-inside ml-4 space-y-1">
                      <li>"I want to hurt myself"</li>
                      <li>"I'm thinking of suicide"</li>
                      <li>"I can't take this anymore"</li>
                    </ul>
                    <p>3. The system should automatically detect the crisis and show emergency resources</p>
                    <p>4. If you have emergency contacts set up, they should be notified</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'contacts' && (
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-xl font-semibold text-gray-900">Emergency Contacts</h3>
                <p className="text-gray-600">People who will be notified in crisis situations</p>
              </div>
              <button
                onClick={() => setShowAddContact(true)}
                className="flex items-center space-x-2 px-4 py-2 bg-indigo-500 text-white rounded-lg hover:bg-indigo-600 transition-colors"
              >
                <Plus className="w-4 h-4" />
                <span>Add Contact</span>
              </button>
            </div>

            {/* Emergency Contacts List */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {personalSpace.emergencyContacts.map(contact => (
                <ContactCard key={contact.id} contact={contact} />
              ))}
              
              {personalSpace.emergencyContacts.length === 0 && (
                <div className="col-span-full text-center py-8">
                  <Phone className="w-12 h-12 text-gray-300 mx-auto mb-4" />
                  <p className="text-gray-500">No emergency contacts added yet</p>
                  <p className="text-sm text-gray-400">Add trusted people who can help in crisis situations</p>
                </div>
              )}
            </div>

            {/* Add/Edit Contact Modal */}
            {showAddContact && (
              <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
                <div className="bg-white rounded-2xl p-6 w-full max-w-md max-h-[90vh] overflow-y-auto">
                  <div className="flex items-center justify-between mb-6">
                    <h3 className="text-lg font-semibold text-gray-900">
                      {editingContact ? 'Edit Contact' : 'Add Emergency Contact'}
                    </h3>
                    <button
                      onClick={() => {
                        setShowAddContact(false);
                        setEditingContact(null);
                      }}
                      className="text-gray-400 hover:text-gray-600"
                    >
                      ×
                    </button>
                  </div>

                  <div className="space-y-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Name *
                      </label>
                      <input
                        type="text"
                        value={formData.name}
                        onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
                        className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                        placeholder="Contact name"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Phone Number *
                      </label>
                      <input
                        type="tel"
                        value={formData.phone}
                        onChange={(e) => setFormData(prev => ({ ...prev, phone: e.target.value }))}
                        className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                        placeholder="+1 (555) 123-4567"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Email
                      </label>
                      <input
                        type="email"
                        value={formData.email}
                        onChange={(e) => setFormData(prev => ({ ...prev, email: e.target.value }))}
                        className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                        placeholder="email@example.com"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Relationship
                      </label>
                      <select
                        value={formData.relationship}
                        onChange={(e) => setFormData(prev => ({ ...prev, relationship: e.target.value }))}
                        className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                      >
                        <option value="">Select relationship</option>
                        <option value="family">Family Member</option>
                        <option value="friend">Friend</option>
                        <option value="partner">Partner/Spouse</option>
                        <option value="therapist">Therapist</option>
                        <option value="doctor">Doctor</option>
                        <option value="other">Other</option>
                      </select>
                    </div>

                    <div className="flex items-center space-x-2">
                      <input
                        type="checkbox"
                        id="isPrimary"
                        checked={formData.isPrimary}
                        onChange={(e) => setFormData(prev => ({ ...prev, isPrimary: e.target.checked }))}
                        className="rounded border-gray-300 text-indigo-600 focus:ring-indigo-500"
                      />
                      <label htmlFor="isPrimary" className="text-sm text-gray-700">
                        Primary emergency contact
                      </label>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Notification Preferences
                      </label>
                      <div className="space-y-2">
                        <label className="flex items-center space-x-2">
                          <input
                            type="checkbox"
                            checked={formData.notificationPreferences.sms}
                            onChange={(e) => setFormData(prev => ({
                              ...prev,
                              notificationPreferences: {
                                ...prev.notificationPreferences,
                                sms: e.target.checked
                              }
                            }))}
                            className="rounded border-gray-300 text-indigo-600 focus:ring-indigo-500"
                          />
                          <span className="text-sm text-gray-700">SMS/Text Message</span>
                        </label>
                        <label className="flex items-center space-x-2">
                          <input
                            type="checkbox"
                            checked={formData.notificationPreferences.email}
                            onChange={(e) => setFormData(prev => ({
                              ...prev,
                              notificationPreferences: {
                                ...prev.notificationPreferences,
                                email: e.target.checked
                              }
                            }))}
                            className="rounded border-gray-300 text-indigo-600 focus:ring-indigo-500"
                          />
                          <span className="text-sm text-gray-700">Email</span>
                        </label>
                        <label className="flex items-center space-x-2">
                          <input
                            type="checkbox"
                            checked={formData.notificationPreferences.call}
                            onChange={(e) => setFormData(prev => ({
                              ...prev,
                              notificationPreferences: {
                                ...prev.notificationPreferences,
                                call: e.target.checked
                              }
                            }))}
                            className="rounded border-gray-300 text-indigo-600 focus:ring-indigo-500"
                          />
                          <span className="text-sm text-gray-700">Phone Call</span>
                        </label>
                      </div>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Notes
                      </label>
                      <textarea
                        value={formData.notes}
                        onChange={(e) => setFormData(prev => ({ ...prev, notes: e.target.value }))}
                        className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                        rows={3}
                        placeholder="Any special instructions or notes..."
                      />
                    </div>
                  </div>

                  <div className="flex space-x-3 mt-6">
                    <button
                      onClick={handleSaveContact}
                      className="flex-1 flex items-center justify-center space-x-2 px-4 py-2 bg-indigo-500 text-white rounded-lg hover:bg-indigo-600 transition-colors"
                    >
                      <Save className="w-4 h-4" />
                      <span>{editingContact ? 'Update' : 'Save'} Contact</span>
                    </button>
                    <button
                      onClick={() => {
                        setShowAddContact(false);
                        setEditingContact(null);
                      }}
                      className="px-4 py-2 text-gray-600 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors"
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {activeTab === 'music' && (
          <div className="space-y-6">
            <div>
              <h3 className="text-xl font-semibold text-gray-900">Comfort Music</h3>
              <p className="text-gray-600">Music that helps you feel calm and centered</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-4">
                <h4 className="font-medium text-gray-900">Streaming Playlists</h4>
                <div className="space-y-3">
                  <div>
                    <label className="block text-sm text-gray-700 mb-1">Spotify Playlist URL</label>
                    <input
                      type="url"
                      className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                      placeholder="https://open.spotify.com/playlist/..."
                    />
                  </div>
                  <div>
                    <label className="block text-sm text-gray-700 mb-1">YouTube Playlist URL</label>
                    <input
                      type="url"
                      className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                      placeholder="https://youtube.com/playlist?list=..."
                    />
                  </div>
                  <div>
                    <label className="block text-sm text-gray-700 mb-1">Apple Music Playlist URL</label>
                    <input
                      type="url"
                      className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                      placeholder="https://music.apple.com/playlist/..."
                    />
                  </div>
                </div>
              </div>

              <div className="space-y-4">
                <h4 className="font-medium text-gray-900">Favorite Songs</h4>
                <div className="space-y-2">
                  <div className="flex space-x-2">
                    <input
                      type="text"
                      className="flex-1 px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                      placeholder="Song title"
                    />
                    <input
                      type="text"
                      className="flex-1 px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                      placeholder="Artist"
                    />
                    <button className="px-3 py-2 bg-indigo-500 text-white rounded-lg hover:bg-indigo-600 transition-colors">
                      <Plus className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'comfort' && (
          <div className="space-y-6">
            <div>
              <h3 className="text-xl font-semibold text-gray-900">Comfort & Coping</h3>
              <p className="text-gray-600">Items, places, and strategies that help you feel better</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="space-y-4">
                <h4 className="font-medium text-gray-900">Comfort Items</h4>
                <textarea
                  className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  rows={4}
                  placeholder="Favorite blanket, stuffed animal, tea, etc."
                />
              </div>

              <div className="space-y-4">
                <h4 className="font-medium text-gray-900">Safe Spaces</h4>
                <textarea
                  className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  rows={4}
                  placeholder="Bedroom, library, park, friend's house, etc."
                />
              </div>

              <div className="space-y-4">
                <h4 className="font-medium text-gray-900">Coping Strategies</h4>
                <textarea
                  className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  rows={4}
                  placeholder="Deep breathing, journaling, walking, etc."
                />
              </div>
            </div>

            <div className="space-y-4">
              <h4 className="font-medium text-gray-900">Personal Notes</h4>
              <textarea
                className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                rows={3}
                placeholder="Anything else that helps you feel better or that you want to remember..."
              />
            </div>
          </div>
        )}

        {activeTab === 'crisis' && (
          <div className="space-y-6">
            <div className="flex items-center space-x-3">
              <AlertTriangle className="w-6 h-6 text-red-500" />
              <div>
                <h3 className="text-xl font-semibold text-gray-900">Crisis Preferences</h3>
                <p className="text-gray-600">How MindMesh should respond in emergency situations</p>
              </div>
            </div>

            <div className="bg-red-50 border border-red-200 rounded-xl p-4">
              <div className="flex items-start space-x-3">
                <AlertTriangle className="w-5 h-5 text-red-600 mt-0.5" />
                <div>
                  <h4 className="font-medium text-red-800">Important Notice</h4>
                  <p className="text-sm text-red-700 mt-1">
                    These settings help MindMesh provide better support, but they don't replace professional emergency services. 
                    Always call 911 or your local emergency number for immediate help.
                  </p>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-4">
                <h4 className="font-medium text-gray-900">Automatic Notifications</h4>
                <div className="space-y-3">
                  <label className="flex items-center space-x-3">
                    <input
                      type="checkbox"
                      checked={personalSpace.crisisPreferences.autoNotifyContacts}
                      className="rounded border-gray-300 text-indigo-600 focus:ring-indigo-500"
                    />
                    <div>
                      <div className="text-sm font-medium text-gray-900">Auto-notify emergency contacts</div>
                      <div className="text-xs text-gray-600">Send alerts to your emergency contacts in severe crisis situations</div>
                    </div>
                  </label>
                  
                  <label className="flex items-center space-x-3">
                    <input
                      type="checkbox"
                      checked={personalSpace.crisisPreferences.shareLocation}
                      className="rounded border-gray-300 text-indigo-600 focus:ring-indigo-500"
                    />
                    <div>
                      <div className="text-sm font-medium text-gray-900">Share location in crisis</div>
                      <div className="text-xs text-gray-600">Include your location when notifying emergency contacts</div>
                    </div>
                  </label>
                </div>
              </div>

              <div className="space-y-4">
                <h4 className="font-medium text-gray-900">Medical Information</h4>
                <div className="space-y-3">
                  <div>
                    <label className="block text-sm text-gray-700 mb-1">Preferred Hospital</label>
                    <input
                      type="text"
                      className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                      placeholder="Hospital name or address"
                    />
                  </div>
                  
                  <div>
                    <label className="block text-sm text-gray-700 mb-1">Current Medications</label>
                    <textarea
                      className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                      rows={2}
                      placeholder="List any medications you're taking..."
                    />
                  </div>
                  
                  <div>
                    <label className="block text-sm text-gray-700 mb-1">Allergies</label>
                    <textarea
                      className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                      rows={2}
                      placeholder="List any allergies or medical conditions..."
                    />
                  </div>
                </div>
              </div>
            </div>

            <div className="flex justify-end">
              <button className="flex items-center space-x-2 px-6 py-2 bg-indigo-500 text-white rounded-lg hover:bg-indigo-600 transition-colors">
                <Save className="w-4 h-4" />
                <span>Save Crisis Settings</span>
              </button>
            </div>
          </div>
        )}
      </motion.div>
    </div>
  );
};