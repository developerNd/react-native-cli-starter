import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import React, { useState } from 'react';
import { StyleSheet, TextInput, TouchableOpacity, View } from 'react-native';
import { BORDER_RADIUS, COLORS, SPACING } from '../constants/theme';

interface SearchBarProps {
    placeholder?: string;
    onSearch?: (query: string) => void;
    onFocus?: () => void;
    onBlur?: () => void;
}

export const SearchBar = ({
    placeholder = 'Search...',
    onSearch,
    onFocus,
    onBlur
}: SearchBarProps) => {
    const [searchQuery, setSearchQuery] = useState('');
    const [isFocused, setIsFocused] = useState(false);

    const handleSearch = (text: string) => {
        setSearchQuery(text);
        onSearch?.(text);
    };

    const handleClear = () => {
        setSearchQuery('');
        onSearch?.('');
    };

    const handleFocus = () => {
        setIsFocused(true);
        onFocus?.();
    };

    const handleBlur = () => {
        setIsFocused(false);
        onBlur?.();
    };

    return (
        <View style={[styles.container, isFocused && styles.containerFocused]}>
            <MaterialIcons
                name="search"
                size={20}
                color={isFocused ? COLORS.primary : COLORS.slate[400]}
            />
            <TextInput
                style={styles.input}
                placeholder={placeholder}
                placeholderTextColor={COLORS.slate[300]}
                value={searchQuery}
                onChangeText={handleSearch}
                onFocus={handleFocus}
                onBlur={handleBlur}
                cursorColor={COLORS.primary}
                selectionColor={COLORS.primary}
            />
            {searchQuery.length > 0 && (
                <TouchableOpacity onPress={handleClear} style={styles.clearBtn}>
                    <MaterialIcons name="close" size={18} color={COLORS.slate[400]} />
                </TouchableOpacity>
            )}
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: COLORS.white,
        borderRadius: BORDER_RADIUS.xl,
        paddingHorizontal: SPACING.lg,
        height: 48,
        gap: SPACING.sm,
        borderWidth: 2,
        borderColor: 'transparent',
    },
    containerFocused: {
        borderColor: COLORS.primary,
        shadowOpacity: 0.1,
        shadowRadius: 6,
    },
    input: {
        flex: 1,
        fontSize: 15,
        color: COLORS.text,
        height: 48,
        paddingVertical: 0,
    },
    clearBtn: {
        width: 24,
        height: 24,
        borderRadius: 12,
        backgroundColor: COLORS.slate[100],
        justifyContent: 'center',
        alignItems: 'center',
    },
});
