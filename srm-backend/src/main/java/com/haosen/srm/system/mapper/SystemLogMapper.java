package com.haosen.srm.system.mapper;

import com.haosen.srm.system.query.SystemLogQuery;
import com.haosen.srm.system.vo.SystemLogVo;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;

import java.util.List;

@Mapper
public interface SystemLogMapper {
    long countLogin(SystemLogQuery query);
    List<SystemLogVo> selectLogin(SystemLogQuery query);
    SystemLogVo selectLoginDetail(@Param("id") long id);

    long countOperation(SystemLogQuery query);
    List<SystemLogVo> selectOperation(SystemLogQuery query);
    SystemLogVo selectOperationDetail(@Param("id") long id);

    long countSap(SystemLogQuery query);
    List<SystemLogVo> selectSap(SystemLogQuery query);
    SystemLogVo selectSapDetail(@Param("id") long id);

    long countOa(SystemLogQuery query);
    List<SystemLogVo> selectOa(SystemLogQuery query);
    SystemLogVo selectOaDetail(@Param("id") long id);

    long countImage(SystemLogQuery query);
    List<SystemLogVo> selectImage(SystemLogQuery query);
    SystemLogVo selectImageDetail(@Param("id") long id);
}
