package com.haosen.srm.dict.mapper;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.baomidou.mybatisplus.core.metadata.IPage;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.haosen.srm.dict.entity.SpDict;
import com.haosen.srm.dict.entity.SpDictType;
import com.haosen.srm.dict.vo.DictItemVo;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;
import com.haosen.srm.dict.vo.DictItemRowVo;
import com.haosen.srm.dict.vo.DictTypeVo;

import java.util.Collection;
import java.util.List;

@Mapper
public interface DictMapper extends BaseMapper<SpDict> {

    List<DictItemRowVo> selectItemsByTypes(@Param("types") Collection<String> types);

    IPage<DictTypeVo> selectTypePage(
        Page<DictTypeVo> page,
        @Param("dictTypeName") String dictTypeName,
        @Param("dictTypeValue") String dictTypeValue
    );

    List<DictItemVo> selectItemsByTypeId(
        @Param("dictTypeId") Long dictTypeId,
        @Param("keyword") String keyword
    );

    SpDictType selectTypeById(@Param("dictTypeId") Long dictTypeId);

    SpDictType selectActiveTypeByValue(@Param("dictTypeValue") String dictTypeValue);

    long countActiveTypeValue(
        @Param("dictTypeValue") String dictTypeValue,
        @Param("excludeId") Long excludeId
    );

    long countActiveItemValue(
        @Param("dictTypeId") Long dictTypeId,
        @Param("itemValue") String itemValue,
        @Param("excludeId") Long excludeId
    );

    long countActiveItemsByTypeId(@Param("dictTypeId") Long dictTypeId);

    SpDict selectItemById(@Param("itemId") Long itemId);

    int insertDictType(SpDictType dictType);

    int updateDictType(SpDictType dictType);

    int logicalDeleteDictType(@Param("dictTypeId") Long dictTypeId);

    int logicalDeleteItemsByTypeId(@Param("dictTypeId") Long dictTypeId);

    int insertDictItem(SpDict item);

    int updateDictItem(SpDict item);

    int logicalDeleteDictItem(@Param("itemId") Long itemId);
}
