package com.haosen.srm.dict.mapper;

import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;
import com.haosen.srm.dict.vo.DictItemRowVo;

import java.util.Collection;
import java.util.List;

@Mapper
public interface DictMapper {

    List<DictItemRowVo> selectItemsByTypes(@Param("types") Collection<String> types);
}
