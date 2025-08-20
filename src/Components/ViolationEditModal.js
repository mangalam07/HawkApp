import React, { useState } from 'react';
import {
  Image,
  Modal,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View
} from 'react-native';
import Ionicons from 'react-native-vector-icons/Ionicons';
import fonts from '../Utils/Fonts';
import { VIOLATION_CATEGORIES } from '../Utils/ViolationTypes';
import CustomButton from './CustomButton';

const ViolationEditModal = ({ visible, onClose, onUpdate, selectedItems = [] }) => {
  const [selected, setSelected] = useState(selectedItems);

  const toggleSelect = (itemId) => {
    setSelected((prev) =>
      prev.includes(itemId)
        ? prev.filter((id) => id !== itemId)
        : [...prev, itemId]
    );
  };

  const renderViolationItem = ({ item }) => {
    const isSelected = selected.includes(item.id);
    return (
      <TouchableOpacity
        style={[styles.pillButton, isSelected && styles.pillButtonSelected]}
        onPress={() => toggleSelect(item.id)}
      >
        {/* {item.iconSource && (
          <Image source={item.iconSource} style={styles.pillIcon} />
        )} */}
        <Text
          style={[
            styles.pillText,
            isSelected && styles.pillTextSelected,
          ]}
          numberOfLines={1}
          ellipsizeMode="tail"
        >
          {item.label}
        </Text>
      </TouchableOpacity>
    );
  };

  const renderSection = (section, index) => (
    <View key={index} style={styles.sectionContainer}>
      <Text style={styles.sectionTitle}>{section.title}</Text>
      <View style={styles.pillContainer}>
        {section.data.map((item) => renderViolationItem({ item }))}
      </View>
    </View>
  );

  return (
    <Modal
      onRequestClose={onClose}
      visible={visible} animationType="slide" transparent>
      <View style={styles.overlay}>
        <View style={styles.modalContainer}>
          <View style={styles.header}>
            <Text style={styles.title}>Select Violation Types</Text>
            <TouchableOpacity style={styles.closeIcon} onPress={onClose}>
              <Ionicons name="close" size={24} color="#000" />
            </TouchableOpacity>
          </View>

          {/* <Text style={styles.label}>
            {selected.length} selected
          </Text> */}

          <ScrollView
            style={styles.scrollContainer}
            showsVerticalScrollIndicator={true}
          >
            {VIOLATION_CATEGORIES.map((section, index) => renderSection(section, index))}
          </ScrollView>

          <View style={styles.buttonContainer}>
            <TouchableOpacity
              style={styles.clearButton}
              onPress={() => setSelected([])}
            >
              <Text style={styles.clearButtonText}>Clear All</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[
                styles.updateButton,
                selected.length === 0 && styles.updateButtonDisabled
              ]}
              onPress={() => {
                if (selected.length > 0) {
                  onUpdate(selected);
                  onClose();
                }
              }}
              disabled={selected.length === 0}
            >
              <Text style={[
                styles.updateButtonText,
                selected.length === 0 && styles.updateButtonTextDisabled
              ]}>
                Update ({selected.length})
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
};

export default ViolationEditModal;

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: '#00000055',
    justifyContent: 'flex-end',
  },
  modalContainer: {
    backgroundColor: '#fff',
    padding: 20,
    maxHeight: '90%',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
  },
  header: {
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
    position: 'relative',
    paddingBottom: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  title: {
    fontSize: 18,
    fontFamily: fonts.Font_600,
    fontWeight: '600',
    textAlign: 'center',
    color: '#000',
  },
  closeIcon: {
    position: 'absolute',
    right: 0,
    top: 0,
    padding: 4,
  },
  label: {
    fontSize: 16,
    fontFamily: fonts.Font_600,
    color: '#000',
    marginBottom: 15,
    textAlign: 'center',
  },
  sectionList: {
    maxHeight: '65%',
    marginBottom: 20,
  },
  scrollContainer: {
    maxHeight: '80%',
    // marginBottom: 20,
  },
  sectionContainer: {
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 16,
    fontFamily: fonts.Font_600,
    fontWeight: '600',
    color: '#000',
    marginBottom: 12,
    paddingLeft: 4,
  },
  pillContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  pillButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 10,
    paddingHorizontal: 10,
    paddingVertical: 8,
    marginBottom: 8,
    width: '48%',
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 1,
    },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  pillButtonSelected: {
    backgroundColor: '#8B7CF6',
    borderColor: '#8B7CF6',
  },
  pillIcon: {
    width: 16,
    height: 16,
    marginRight: 6,
  },
  pillText: {
    fontSize: 14,
    fontFamily: fonts.Font_600,
    color: '#000',
    flex: 1,
    textAlign: 'left',
  },
  pillTextSelected: {
    color: '#fff',
    fontWeight: '500',
  },
  buttonContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: 15,
    borderTopWidth: 1.5,
    borderTopColor: '#eee',
  },
  clearButton: {
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 20,
    width: '45%',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#000000ff',
    backgroundColor: '#fff',
  },
  clearButtonText: {
    color: '#000000ff',
    fontSize: 14,
    fontFamily: fonts.Font_600,
    fontWeight: '500',
  },
  updateButton: {
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 20,
    width: '45%',
    borderRadius: 8,
    borderWidth: 1,
    backgroundColor: '#000000ff',
  },
  updateButtonText: {
    color: '#fff',
    fontSize: 14,
    fontFamily: fonts.Font_600,
    fontWeight: '500',
  },
  updateButtonTextDisabled: {
    color: '#999',
  },
  updateButtonDisabled: {
    backgroundColor: '#ccc',
    borderColor: '#ccc',
  },
});
