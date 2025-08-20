import { useFocusEffect, useNavigation } from '@react-navigation/native';
import moment from 'moment';
import { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Dimensions,
  FlatList,
  Image,
  Modal,
  Pressable,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TouchableOpacity,
  View
} from 'react-native';
import CheckBox from 'react-native-check-box';
import DatePicker from 'react-native-date-picker';
import Ionicons from 'react-native-vector-icons/Ionicons';
import DeletIcon from 'react-native-vector-icons/MaterialIcons';
import { DeleteDatabyId } from '../../SQliteDb/DeleteDatabyId';
import { GetDataSQlite } from '../../SQliteDb/GetDataSQlite';
import { rHeight, rWidth } from '../../Utils/Pixals';
import fonts from '../../Utils/Fonts';
import COLORS from '../../Utils/Colors';
import DeleteConfirmModal from '../../Components/DeleteConfirmModal';
import { VIOLATION_CATEGORIES, getViolationById } from '../../Utils/ViolationTypes';

// Map the real violation categories with proper icons and colors
const categoryDisplayConfig = [
  {
    id: 'Driving & Rider Behavior',
    title: 'Driving & Rider Behavior',
    icon: '🏍️',
    color: '#FF6B6B',
  },
  {
    id: 'Traffic Signal & Lane',
    title: 'Traffic Signal & Lane',
    icon: '🚦',
    color: '#4ECDC4',
  },
  {
    id: 'Vehicle Condition & Registration',
    title: 'Vehicle Condition & Registration',
    icon: '📋',
    color: '#96CEB4',
  },
  {
    id: 'Parking',
    title: 'Parking',
    icon: '🅿️',
    color: '#45B7D1',
  },
  {
    id: 'Overloading & Commercial',
    title: 'Overloading & Commercial',
    icon: '�',
    color: '#FFEAA7',
  },
  {
    id: 'Documentation',
    title: 'Documentation',
    icon: '📄',
    color: '#74B9FF',
  },
  {
    id: 'Noise & Emission',
    title: 'Noise & Emission',
    icon: '🌫️',
    color: '#A29BFE',
  },
  {
    id: 'Miscellaneous',
    title: 'Miscellaneous',
    icon: '⚠️',
    color: '#FD79A8',
  }
];

const Violations = () => {
  const navigation = useNavigation();

  const [fromDate, setFromDate] = useState(new Date());
  const [showFromPicker, setShowFromPicker] = useState(false);
  const [data, setData] = useState([]);
  const [originalData, setOriginalData] = useState([]);
  const [showSelect, setShowSelect] = useState(false);
  const [selectAll, setSelectAll] = useState([]);
  const [selectedCategories, setSelectedCategories] = useState([]);
  const [filterVisible, setFilterVisible] = useState(false);
  const [statusFilters, setStatusFilters] = useState({
    All: true,
    New: false,
    Raised: false,
    Rejected: false,
  });
  const [selectedTime, setSelectedTime] = useState(new Date()); // stores selected time
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const [isFetchingMore, setIsFetchingMore] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [showAllCategories, setShowAllCategories] = useState(false);

  const ITEMS_PER_PAGE = 20;

  useFocusEffect(
    useCallback(() => {
      CallDB(true);
    }, [])
  );

  useEffect(() => {
    applyFilters();
  }, [statusFilters, selectedCategories, fromDate, selectedTime, originalData]);

  const CallDB = async (initialLoad = false) => {
    const result = await GetDataSQlite();
    const sortedResult = result.sort((a, b) => b.Id - a.Id);

    if (initialLoad) {
      const initialData = sortedResult.slice(0, ITEMS_PER_PAGE);
      setOriginalData(sortedResult);
      setPage(1);
      setHasMore(sortedResult.length > ITEMS_PER_PAGE);

      // Check if any filters are applied
      const hasActiveFilters =
        selectedCategories.length > 0 ||
        Object.values(statusFilters).some(filter => filter) ||
        !moment(fromDate).isSame(moment(), 'day');

      if (hasActiveFilters) {
        // Don't set data directly, let applyFilters handle it
        // applyFilters will be triggered by useEffect when originalData changes
      } else {
        // No filters applied, show initial data
        setData(initialData);
      }
    } else {
      const nextPage = page + 1;
      const newData = sortedResult.slice(0, nextPage * ITEMS_PER_PAGE);
      setData(newData);
      setPage(nextPage);
      setHasMore(sortedResult.length > newData.length);
    }
  };
  const handleLoadMore = async () => {
    if (!hasMore || isFetchingMore) return;

    // Check if any filters are applied
    const hasActiveFilters =
      selectedCategories.length > 0 ||
      Object.keys(statusFilters).find(status => statusFilters[status]) !== 'All' ||
      !moment(fromDate).isSame(moment(), 'day');

    // Don't load more if filters are applied (show all filtered results)
    if (hasActiveFilters) return;

    setIsFetchingMore(true);
    await CallDB();
    setIsFetchingMore(false);
  };
  const applyFilters = () => {
    if (!originalData || originalData.length === 0) return;

    // Check if any filters are applied
    const hasActiveFilters =
      selectedCategories.length > 0 ||
      Object.keys(statusFilters).find(status => statusFilters[status]) !== 'All' ||
      !moment(fromDate).isSame(moment(), 'day');

    if (!hasActiveFilters) {
      // No filters applied, show paginated data
      const paginatedData = originalData.slice(0, ITEMS_PER_PAGE);
      setData(paginatedData);
      setPage(1);
      setHasMore(originalData.length > ITEMS_PER_PAGE);
      return;
    }

    // Apply filters
    const filtered = originalData?.filter(item => {
      // Status filter - check if any status is selected
      const selectedStatuses = Object.keys(statusFilters).filter(status => statusFilters[status]);
      const matchesStatus = selectedStatuses.length === 0 ||
        selectedStatuses.includes('All') ||
        selectedStatuses.includes(item.challan_status);

      // Violation type filter - filter by violation types directly
      const matchesViolationType = selectedCategories.length === 0 || (() => {
        // If no violation types or empty or "--", exclude from filter (don't show when filters are selected)
        if (!item.violation_types || item.violation_types.trim() === '' || item.violation_types.trim() === '--') {
          return false; // Don't include items with no violation types when filters are applied
        }

        // Get selected violation labels
        const selectedViolationLabels = selectedCategories.map(selectedViolationId => {
          const selectedViolation = getViolationById(selectedViolationId);
          return selectedViolation ? selectedViolation.label.toLowerCase() : '';
        }).filter(label => label !== '');

        // Check if any of the item's violations match the selected violation types
        const itemViolationTypes = item.violation_types.split(',').map(v => v.trim().toLowerCase());

        return selectedViolationLabels.some(selectedLabel =>
          itemViolationTypes.some(itemViolation =>
            itemViolation.includes(selectedLabel) || selectedLabel.includes(itemViolation)
          )
        );
      })();

      // Date filter
      const itemMoment = moment.utc(item.timestamp).local();
      const itemDate = itemMoment.clone().startOf('day');
      const filterDate = moment(fromDate).startOf('day');
      const matchesDate = itemDate.isSame(filterDate, 'day');

      return matchesViolationType && matchesStatus && matchesDate;
    });

    setData(filtered);
    // Reset pagination for filtered data
    setPage(1);
    setHasMore(false); // Disable pagination for filtered results
  };
  const toggleStatus = (status) => {
    setStatusFilters(prev => {
      // If clicking the same status that's already selected, keep it selected
      if (prev[status]) {
        return prev; // Don't change anything
      }

      // Otherwise, select only this status
      const newFilters = {
        All: false,
        New: false,
        Raised: false,
        Rejected: false,
      };
      newFilters[status] = true;
      return newFilters;
    });
  };
  const formatDateWithMoment = isoString => {
    return moment(isoString).format('DD/MMM/YYYY | h:mm A');
  };
  const ViolationItem = ({ item }) => {
    const {
      location_text,
      violation_types,
      timestamp,
      composite_image_path,
      challan_status
    } = item;

    let formatDateTime = formatDateWithMoment(timestamp);
    let formatAddress = location_text
      ? location_text.split(',').slice(0, 3).join(',').trim()
      : 'No Address';

    const isSelected = selectAll.some(selectedItem => selectedItem.Id === item.Id);
    return (
      <TouchableOpacity
        activeOpacity={0.8}
        onPress={() => {
          if (showSelect) {
            if (isSelected) {
              setSelectAll(prev => prev.filter(i => i.Id !== item.Id));
            } else {
              setSelectAll(prev => [...prev, item]);
            }
          } else {
            navigation.navigate('Details', item)
          }
        }}
        style={styles.card}
      >
        {showSelect && (
          <View style={{ marginRight: 10 }}>
            <CheckBox
              onClick={() => {
                if (isSelected) {
                  setSelectAll(prev => prev.filter(i => i.Id !== item.Id));
                } else {
                  setSelectAll(prev => [...prev, item]);
                }
              }}
              isChecked={isSelected}
            />
          </View>
        )}

        <Image
          source={{ uri: composite_image_path }}
          style={styles.image}
        />
        <View style={styles.infoContainer}>
          <View style={styles.titleContainer}>
            <Text
              style={styles.title}
              numberOfLines={2}
              ellipsizeMode="tail"
            >
              {violation_types && violation_types.trim() !== '' && violation_types.trim() !== '--'
                ? violation_types
                : '--'}
            </Text>
          </View>
          <Text style={styles.subTitle}>{formatDateTime}</Text>
          <Text style={styles.subTitle}>{formatAddress}</Text>
        </View>
        <View
          style={[
            styles.statusContainer,
            {
              backgroundColor:
                challan_status === 'New'
                  ? '#007AFF'
                  : challan_status === 'Raised'
                    ? '#34C759'
                    : challan_status === 'Rejected'
                      ? '#FF3B30'
                      : item.statusColor,
            },
          ]}
        >
          <Text style={styles.statusText}>{challan_status}</Text>
        </View>
      </TouchableOpacity>
    );
  };
  const formatDate = (date) => {
    if (!date) return 'DD-MM-YYYY';

    const day = date.getDate().toString().padStart(2, '0');
    const month = date.toLocaleString('en-US', { month: 'long' }); // 'June'
    const year = date.getFullYear();

    return `${day} ${month} ${year}`;
  };
  const DeletViolation = async () => {
    try {
      for (const item of selectAll) {
        const Id = item.Id;
        await DeleteDatabyId(Id);
        CallDB();
        setShowSelect(false);
        setSelectAll([]);
        console.log(`Deleted item with Id: ${Id}`);
      }
      console.log("All selected violations deleted successfully.");
    } catch (error) {
      setShowSelect(false);
      console.error("Error while deleting violations:", error);
    }
  };
  const resetFilter = () => {
    setSelectedCategories([]);
    setFromDate(new Date());
    setShowFromPicker(false);
    setStatusFilters({ All: true, New: false, Raised: false, Rejected: false });
    setSelectedTime(new Date());
    // Reset to show all data
    const paginatedData = originalData.slice(0, ITEMS_PER_PAGE);
    setData(paginatedData);
    setPage(1);
    setHasMore(originalData.length > ITEMS_PER_PAGE);
    setFilterVisible(false);
  };

  function getTruncatedLabel(label, maxLength = 19) {
    if (label.length > maxLength) {
      return label.slice(0, maxLength - 3) + '...';
    }
    return label;
  }

  return (
    <View style={styles.container}>
      {/* Header */}
      <StatusBar
        translucent
        backgroundColor="transparent"
        barStyle="light-content"
      />

      <DeleteConfirmModal
        visible={showDeleteModal}
        onCancel={() => setShowDeleteModal(false)}
        onConfirm={() => {
          DeletViolation(); // your delete logic
          setShowDeleteModal(false);
        }}
        length={selectAll?.length}
      />

      {/* Filter Bottom Sheet */}
      <Modal animationType="slide" transparent={true} visible={filterVisible} onRequestClose={() => setFilterVisible(false)}>
        <View style={styles.modalOverlay}>
          <View style={styles.modalContainer}>
            {/* <View style={styles.modalHandle} /> */}
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Filter</Text>
              <Pressable style={{ position: 'absolute', width: 60, alignItems: 'flex-end', right: 10, bottom: 10 }} onPress={() => setFilterVisible(false)}>
                <Ionicons name="close-outline" size={28} color="black" />
              </Pressable>
            </View>

            <ScrollView contentContainerStyle={{ paddingBottom: rHeight(20), paddingHorizontal: rWidth(16) }}>
              {/* Date Filter */}
              <Text style={styles.sectionTitle}>Date</Text>
              <TouchableOpacity
                onPress={() => {
                  setShowFromPicker(true)
                }}
                activeOpacity={0.8} style={styles.inputBox}>
                <View style={styles.dateview}>
                  <Ionicons name="calendar-outline" size={20} color="#000" />
                  <Text style={[styles.inputText, { marginLeft: 10 }]}>
                    {formatDate(fromDate)}
                  </Text>
                </View>
                <Image
                  source={require('../../Assets/Group366.png')}
                  style={styles.editIcon}
                  resizeMode='contain'
                />
              </TouchableOpacity>

              <DatePicker
                modal
                mode="date"
                open={showFromPicker}
                date={fromDate || new Date()}
                maximumDate={new Date()}
                onConfirm={(selectedDate) => {
                  setFromDate(selectedDate);
                  setShowFromPicker(false);
                }}
                onCancel={() => {
                  setShowFromPicker(false);
                }}
                title={"Select Date"}
              />

              <View style={styles.headerLine} />


              {/* Status Filter */}
              <Text style={styles.sectionTitle}>Status</Text>
              <View style={styles.statusButtonContainer}>
                {[
                  { key: 'All', label: 'All' },
                  { key: 'New', label: 'New' },
                  { key: 'Raised', label: 'Uploaded' },
                  { key: 'Rejected', label: 'Rejected' }
                ].map(({ key, label }) => {
                  const isSelected = statusFilters[key];

                  return (
                    <>
                      <TouchableOpacity
                        key={key}
                        onPress={() => toggleStatus(key)}
                        style={[
                          styles.statusButton,
                          isSelected && styles.statusButtonSelected
                        ]}
                      >
                        <Text style={[
                          styles.statusButtonText,
                          isSelected && styles.statusButtonTextSelected
                        ]}>
                          {label}
                        </Text>
                      </TouchableOpacity>
                    </>
                  );
                })}
              </View>

              <View style={styles.headerLine} />


              {/* Violation Type */}
              <Text style={styles.sectionTitle}>Violation type</Text>
              {(showAllCategories ? VIOLATION_CATEGORIES : VIOLATION_CATEGORIES.slice(0, 2)).map((category, catIdx) => (
                <View key={category.title} style={{ marginBottom: 18 }}>
                  <Text style={styles.subSectionTitle}>{category.title}</Text>
                  <View style={{ flexDirection: 'row', flexWrap: 'wrap' }}>
                    {category.data.map((violation, idx) => {
                      // 2 buttons per row
                      return (
                        <View key={violation.id} style={{ width: '48%', marginRight: idx % 2 === 0 ? '4%' : 0, marginBottom: 10 }}>
                          <TouchableOpacity
                            onPress={() => {
                              if (selectedCategories.includes(violation.id)) {
                                setSelectedCategories(prev => prev.filter(id => id !== violation.id));
                              } else {
                                setSelectedCategories(prev => [...prev, violation.id]);
                              }
                            }}
                            style={[
                              styles.violationPill,
                              selectedCategories.includes(violation.id) && styles.violationPillSelected
                            ]}
                          >
                            <Text style={[
                              styles.violationPillText,
                              selectedCategories.includes(violation.id) && styles.violationPillTextSelected
                            ]}>{getTruncatedLabel(violation.label)}</Text>
                          </TouchableOpacity>
                        </View>
                      );
                    })}
                  </View>
                </View>
              ))}
              <TouchableOpacity style={styles.showLessContainer} onPress={() => setShowAllCategories(v => !v)}>
                <Text style={styles.showLessText}>{showAllCategories ? 'Show less' : 'Show more'}</Text>
                <Ionicons name={showAllCategories ? 'chevron-up' : 'chevron-down'} size={16} color="#666" />
              </TouchableOpacity>

            </ScrollView>

            <View style={styles.buttonRow}>
              <TouchableOpacity
                style={[styles.button, styles.clearButton]}
                onPress={() => {
                  resetFilter()
                }}
              >
                <Text style={styles.clearText}>Clear</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.button, styles.searchButton]}
                onPress={() => {
                  setFilterVisible(false);
                  // Force apply filters
                  setTimeout(() => applyFilters(), 100);
                }}
              >
                <Text style={styles.searchText}>Search</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {data?.length
        && showSelect ?
        <>
          <View style={styles.selectItemview}>
            <TouchableOpacity
              style={styles.subnotch1}
              onPress={() => {
                setShowSelect(false)
                setSelectAll([]);
              }}>
              <Text style={styles.cancelText}>Cancel</Text>
            </TouchableOpacity>
            {
              selectAll?.length > 0 &&
              <TouchableOpacity
                style={styles.subnotch2}
                onPress={() => setShowDeleteModal(true)}>
                <DeletIcon name="delete-outline" size={24} color="#000" />
              </TouchableOpacity>
            }

          </View>

          {
            showSelect &&
            <TouchableOpacity
              style={{
                flexDirection: 'row',
                alignItems: 'center',
                paddingHorizontal: rWidth(16), paddingVertical: rHeight(6)
              }}
              onPress={() => {
                const allSelected =
                  data.length > 0 &&
                  data.every(item => selectAll.some(sel => sel.Id === item.Id));

                if (allSelected) {
                  // Deselect all items
                  setSelectAll([]);
                } else {
                  // Select all items
                  setSelectAll([...data]);
                }
              }}
            >
              {data?.length == selectAll?.length && <CheckBox
                onClick={() => {
                  const allSelected =
                    data.length > 0 &&
                    data.every(item => selectAll.some(sel => sel.Id === item.Id));

                  if (allSelected) {
                    // Deselect all items
                    setSelectAll([]);
                  } else {
                    // Select all items
                    setSelectAll([...data]);
                  }
                }}
                isChecked={data?.length == selectAll?.length ? true : false}
              />}
              <Text style={{
                marginLeft: 5,
                fontSize: 16,
                fontFamily: fonts.Font_500,
                color: '#191A1A'
              }}>
                Select All {selectAll?.length > 0 ? '(' + selectAll.length + ')' : ''}
              </Text>
            </TouchableOpacity>
          }
        </>
        :
        <>
          <View style={styles.headerContainer}>
            {/* Select Button */}
            <TouchableOpacity
              style={[styles.headernotch, { paddingRight: 35 }]}
              hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
              onPress={() => setShowSelect(true)}>
              <Text style={styles.cancelText}>Select</Text>
            </TouchableOpacity>

            {/* Filter Icon */}
            <TouchableOpacity
              style={[styles.headernotch, { paddingLeft: 70 }]}
              hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
              onPress={() => setFilterVisible(true)}>
              <Ionicons name="options-outline" size={26} color="black" />
            </TouchableOpacity>
          </View>
        </>
      }
      <View style={styles.headerLine} />

      {/* Data Listing */}
      {data.length > 0 ? (
        <FlatList
          data={data}
          keyExtractor={(item) => item.Id.toString()}
          renderItem={({ item }) => <ViolationItem item={item} />}
          contentContainerStyle={styles.listContent}
          onEndReached={handleLoadMore}
          onEndReachedThreshold={0.5}
          ListFooterComponent={
            isFetchingMore ? (
              <View style={styles.lazyLoader}>
                <ActivityIndicator size={30} color="#007AFF" style={{ marginVertical: 16 }} />
              </View>
            ) : null
          }
        />
      ) : (
        <View style={styles.bellIconContainer}>
          <Text style={styles.mess1}>No Violation History</Text>
          <Text style={styles.mess2}>You’ll see data here when they Add</Text>
        </View>
      )}

    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
    paddingTop: 15
  },
  headerLine: {
    height: 1,
    backgroundColor: '#E5E5E5',
    // top: 25,
  },
  headerContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: rHeight(25),
  },
  headernotch: {
    height: Dimensions.get('screen').height / 15,
    width: Dimensions.get('screen').width / 3,
    alignItems: 'center',
    justifyContent: 'center'
  },
  cancelText: {
    fontSize: 20,
    fontFamily: fonts.Font_500,
    color: '#000',
  },
  selectItemview: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: rHeight(25),
  },
  subnotch1: {
    height: Dimensions.get('screen').height / 15,
    width: Dimensions.get('screen').width / 3.5,
    alignItems: 'center',
    justifyContent: 'center',
    paddingRight: 13,
  },
  subnotch2: {
    height: Dimensions.get('screen').height / 15,
    width: Dimensions.get('screen').width / 5.2,
    alignItems: 'center',
    justifyContent: 'center',
    paddingLeft: 20,
  },
  actions: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  uploadButton: {
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: COLORS.button_color,
    borderRadius: 6,
    justifyContent: 'center',

    width: rWidth(78),
    alignItems: 'center',
    height: rHeight(30),
    marginRight: rWidth(8),

  },
  uploadText: {
    color: COLORS.white,
    fontSize: 17,
    fontFamily: fonts.Font_500
  },
  rejectButton: {
    borderColor: COLORS.button_color,
    borderWidth: 1,
    borderRadius: 6,
    justifyContent: 'center',

    width: rWidth(78),
    alignItems: 'center',
    height: rHeight(30)

  },
  rejectText: {
    color: COLORS.button_color,
    fontSize: 16,
    fontWeight: '500',
  },
  headerTitle: { fontSize: 24, fontFamily: fonts.Font_600 },
  listContent: { paddingHorizontal: rWidth(16), paddingBottom: rHeight(80) },
  lazyLoader: {
    backgroundColor: '#fff',
    elevation: 2,
    height: rHeight(42),
    width: rWidth(40),
    alignSelf: 'center',
    justifyContent: 'center',
    borderRadius: 30,
    padding: 10
  },
  bellIconContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center'
  },
  mess1: {
    fontSize: 16,
    fontFamily: fonts.Font_700
  },
  mess2: {
    fontSize: 14,
    marginTop: rHeight(10),
    color: COLORS.placeholder_color,
    textAlign: 'center',
    paddingHorizontal: rWidth(30)
  },
  card: {
    flexDirection: 'row',
    backgroundColor: COLORS.white,
    borderRadius: 12,
    padding: 12,
    top: 4,
    marginBottom: rHeight(12),
    alignItems: 'center',
    shadowColor: COLORS.black,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  image: { width: rWidth(60), height: rHeight(60), borderRadius: 8, marginRight: rWidth(12) },
  infoContainer: { flex: 1 },
  titleContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    marginBottom: 2
  },
  title: {
    fontSize: 16,
    fontFamily: fonts.Font_700,
    color: COLORS.black,
    marginRight: 6,
    flexShrink: 1
  },
  moreText: {
    fontSize: 12,
    color: '#007AFF',
    fontFamily: fonts.Font_500,
    backgroundColor: '#E6F3FF',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 10,
    overflow: 'hidden'
  },
  subTitle: { fontSize: 14, color: '#777', marginTop: rHeight(2) },
  statusContainer: {
    paddingHorizontal: rWidth(8),
    paddingVertical: rHeight(4),
    borderRadius: 6,
  },
  statusText: { color: COLORS.white, fontSize: 12, fontFamily: fonts.Font_500 },
  navTextInactive: { fontSize: 12, color: 'gray', marginTop: rHeight(4) },
  // modalOverlay: {
  //   flex: 1,
  //  backgroundColor: 'rgba(0,0,0,0.3)',
  // },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    paddingTop: rHeight(80), // Show only topbar of actual screen
  },
  modalContainer: {
    flex: 1,
    backgroundColor: '#fff',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    paddingTop: rHeight(8),
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -2 },
    shadowOpacity: 0.25,
    shadowRadius: 10,
    elevation: 5,
  },
  modalHandle: {
    width: rWidth(40),
    height: rHeight(5),
    borderRadius: 3,
    alignSelf: 'center',
    marginVertical: rWidth(8),
  },
  modalHeader: {
    paddingTop: rHeight(5),
    paddingBottom: rHeight(10),
    borderBottomWidth: 0.5,
    borderColor: COLORS.border_color
  },
  modalTitle: { fontSize: 18, fontFamily: fonts.Font_600, textAlign: 'center' },
  sectionTitle: { fontSize: 16, fontFamily: fonts.Font_500, marginTop: rHeight(16), marginBottom: rHeight(8) },
  chipContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-around',
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    paddingVertical: rHeight(9),
    paddingHorizontal: rWidth(12),
    marginBottom: rHeight(8),
    width: '48%',
    paddingRight: rWidth(50)
  },
  inputBox: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    padding: 12,
    justifyContent: 'space-between',
    marginBottom: rHeight(12),
  },
  editIcon: {
    height: rHeight(20),
    width: rWidth(20)
  },
  dateview: {
    flexDirection: "row",
    width: '50%',
  },
  inputText: { color: '#555', fontSize: 14 },
  checkboxContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: rHeight(12),
  },
  checkboxLabel: { fontSize: 16, color: COLORS.black },
  buttonRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    // marginTop: rHeight(20),
    paddingVertical: rHeight(15),
    paddingHorizontal: rWidth(16),
    bottom: 20,
    backgroundColor: '#fff',
    borderTopWidth: 1,
    borderTopColor: '#E5E5E5',

  },
  button: {
    flex: 1,
    alignItems: 'center',
    padding: 14,
    borderRadius: 8,
    marginHorizontal: rWidth(4),
  },
  clearButton: { borderWidth: 1, borderColor: COLORS.black },
  clearText: { color: COLORS.black, fontFamily: fonts.Font_500 },
  searchButton: { backgroundColor: COLORS.black },
  searchText: { color: COLORS.white, fontFamily: fonts.Font_500 },
  selectedChip: {
    backgroundColor: '#007AFF', // blue or your primary
    borderColor: '#007AFF',
  },
  categoryContainer: {
    gap: 12,
  },
  categoryChip: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 12,
    padding: 16,
    backgroundColor: '#fff',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  selectedCategoryChip: {
    borderColor: 'transparent',
    shadowOpacity: 0.2,
  },
  categoryIcon: {
    fontSize: 24,
    marginRight: 12,
  },
  categoryTextContainer: {
    flex: 1,
  },
  categoryTitle: {
    fontSize: 16,
    fontFamily: fonts.Font_600,
    color: '#000',
    marginBottom: 4,
  },
  categoryCount: {
    fontSize: 11,
    color: '#888',
    fontFamily: fonts.Font_500,
    marginBottom: 2,
  },
  categoryKeywords: {
    fontSize: 12,
    color: '#666',
    fontFamily: fonts.Font_400,
  },
  selectedCategoryText: {
    color: '#fff',
  },
  statusButtonContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginBottom: rHeight(16),
    borderWidth: 0.8,
    borderRadius: 7,
    borderColor: '#ddd',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 10,
  },
  statusButton: {
    width: '25%',
    paddingVertical: 8,
    paddingHorizontal: 3,
    borderColor: '#ddd',
    backgroundColor: '#fff',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 8,
  },
  statusButtonSelected: {
    // backgroundColor: '#8B7CF6',
    // borderColor: '#8B7CF6',
    borderWidth: 1,
    borderRadius: 7,
    borderColor: '#000000ff',
  },
  statusButtonText: {
    fontSize: 14,
    fontFamily: fonts.Font_500,
    color: '#000',
  },
  statusButtonTextSelected: {
    color: '#000',
  },
  // New pill-style button styles
  pillButton: {
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#ddd',
    backgroundColor: '#fff',
    marginRight: 8,
    marginBottom: 8,
  },
  pillButtonSelected: {
    backgroundColor: '#8B7CF6',
    borderColor: '#8B7CF6',
  },
  pillButtonText: {
    fontSize: 14,
    fontFamily: fonts.Font_500,
    color: '#000',
  },
  pillButtonTextSelected: {
    color: '#fff',
  },
  // Violation type styles
  subSectionTitle: {
    fontSize: 14,
    fontFamily: fonts.Font_700, // Use bold font family
    color: '#000',
    marginTop: 16,
    marginBottom: 8,
    fontWeight: 'bold', // Ensure boldness
  },
  violationPillContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginBottom: 16,
  },
  violationPill: {
    paddingVertical: 8,
    paddingHorizontal: 10,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#ddd',
    backgroundColor: '#fff',
    // marginRight: 8,
    // marginBottom: 8,
  },
  violationPillSelected: {
    backgroundColor: '#8B7CF6',
    borderColor: '#8B7CF6',
  },
  violationPillText: {
    fontSize: 14,
    fontFamily: fonts.Font_400,
    color: '#000',
  },
  violationPillTextSelected: {
    color: '#fff',
  },
  showLessContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    marginTop: 8,
  },
  showLessText: {
    fontSize: 14,
    fontFamily: fonts.Font_500,
    color: '#666',
    marginRight: 4,
  },
});

export default Violations;
