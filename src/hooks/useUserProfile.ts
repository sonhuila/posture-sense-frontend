import { useState, useEffect } from 'react';
import type { UserProfile } from '../types/posture';

const defaultProfile: UserProfile = {
  id: '1',
  name: 'Usuario',
  age: 25,
  ageGroup: 'ADULT',
  thresholds: {
    neutral: 15,
    mildRisk: 25
  },
  createdAt: new Date(),
  updatedAt: new Date()
};

export function useUserProfile() {
  const [userProfile, setUserProfile] = useState<UserProfile>(defaultProfile);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Cargar perfil desde localStorage
    const loadProfile = () => {
      const savedProfile = localStorage.getItem('postureCorrectUserProfile');
      if (savedProfile) {
        try {
          const parsedProfile = JSON.parse(savedProfile);
          setUserProfile({
            ...parsedProfile,
            createdAt: new Date(parsedProfile.createdAt),
            updatedAt: new Date(parsedProfile.updatedAt)
          });
        } catch (error) {
          console.error('Error loading user profile:', error);
        }
      }
      setLoading(false);
    };

    loadProfile();
  }, []);

  const updateUserProfile = (updates: Partial<UserProfile>) => {
    setUserProfile(prevProfile => {
      const updatedProfile = {
        ...prevProfile,
        ...updates,
        updatedAt: new Date()
      };
      
      // Calcular grupo de edad y umbrales automáticamente
      if (updates.age !== undefined) {
        const ageGroup = calculateAgeGroup(updates.age);
        const thresholds = getThresholdsByAgeGroup(ageGroup);
        
        updatedProfile.ageGroup = ageGroup;
        updatedProfile.thresholds = thresholds;
      }

      // Guardar en localStorage
      localStorage.setItem('postureCorrectUserProfile', JSON.stringify(updatedProfile));
      
      return updatedProfile;
    });
  };

  return {
    userProfile,
    updateUserProfile,
    loading
  };
}

function calculateAgeGroup(age: number): UserProfile['ageGroup'] {
  if (age <= 12) return 'CHILD';
  if (age <= 17) return 'TEEN';
  if (age <= 59) return 'ADULT';
  return 'SENIOR';
}

function getThresholdsByAgeGroup(ageGroup: UserProfile['ageGroup']) {
  switch (ageGroup) {
    case 'CHILD':
      return { neutral: 10, mildRisk: 20 };
    case 'TEEN':
      return { neutral: 12, mildRisk: 22 };
    case 'ADULT':
      return { neutral: 15, mildRisk: 25 };
    case 'SENIOR':
      return { neutral: 20, mildRisk: 30 };
    default:
      return { neutral: 15, mildRisk: 25 };
  }
}